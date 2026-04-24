import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import type {
  KendaraanJamChartData,
  KendaraanJamChartQueryParams,
} from 'src/types/chart';
import { fetchKendaraanJamChart } from 'src/lib/chartApi';

interface UseHourlyVehicleChartState {
  data: KendaraanJamChartData | null;
  isLoading: boolean;
  error: Error | null;
}

export function useHourlyVehicleChart(
  params?: KendaraanJamChartQueryParams
): UseHourlyVehicleChartState {
  const [state, setState] = useState<UseHourlyVehicleChartState>({
    data: null,
    isLoading: true,
    error: null,
  });
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadHourlyChart(): Promise<void> {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const data = await fetchKendaraanJamChart(params);

        if (!cancelled) {
          setState({
            data,
            isLoading: false,
            error: null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            navigate('/auth/auth2/login');
            return;
          }

          const error =
            err instanceof Error
              ? err
              : new Error('Failed to fetch hourly vehicle chart');

          setState({
            data: null,
            isLoading: false,
            error,
          });
        }
      }
    }

    void loadHourlyChart();

    return () => {
      cancelled = true;
    };
  }, [params?.date, navigate]);

  return state;
}
