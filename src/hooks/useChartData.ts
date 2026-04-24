import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import type { KendaraanChartData, PendapatanChartData, ChartQueryParams } from 'src/types/chart';
import { fetchKendaraanChart, fetchPendapatanChart } from 'src/lib/chartApi';

interface UseChartDataState {
  kendaraanData: KendaraanChartData | null;
  pendapatanData: PendapatanChartData | null;
  isLoading: boolean;
  error: Error | null;
}

export function useChartData(params: ChartQueryParams): UseChartDataState {
  const [state, setState] = useState<UseChartDataState>({
    kendaraanData: null,
    pendapatanData: null,
    isLoading: true,
    error: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadCharts(): Promise<void> {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        const [kendaraanData, pendapatanData] = await Promise.all([
          fetchKendaraanChart(params),
          fetchPendapatanChart(params),
        ]);

        if (!cancelled) {
          setState({
            kendaraanData,
            pendapatanData,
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

          const error = err instanceof Error ? err : new Error('Failed to fetch chart data');
          setState({
            kendaraanData: null,
            pendapatanData: null,
            isLoading: false,
            error,
          });
        }
      }
    }

    void loadCharts();

    return () => {
      cancelled = true;
    };
  }, [params.range, params.gate_id, navigate]); // ✅ primitive, bukan object

  return state;
}
