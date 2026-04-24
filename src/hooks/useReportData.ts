import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { ReportData, ReportQueryParams } from 'src/types/report';
import { fetchReport } from 'src/lib/reportApi';

interface UseReportDataState {
  data: ReportData | null;
  isLoading: boolean;
  error: Error | null;
}

export function useReportData(params?: ReportQueryParams): UseReportDataState {
  const [state, setState] = useState<UseReportDataState>({
    data: null,
    isLoading: true,
    error: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadReport(): Promise<void> {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const response = await fetchReport(params);
        if (!cancelled) {
          setState({
            data: response.data,
            isLoading: false,
            error: null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          const error = err instanceof Error ? err : new Error('Failed to fetch report');
          
          // Handle 401 Unauthorized
          if (error.message.includes('401')) {
            navigate('/auth/auth2/login');
            return;
          }

          setState({
            data: null,
            isLoading: false,
            error,
          });
        }
      }
    }

    void loadReport();

    return () => {
      cancelled = true;
    };
  }, [params, navigate]);

  return state;
}
