export interface ReportMetric {
  total: number;
  label: string;
}

export interface ReportMetricWithCurrency extends ReportMetric {
  currency: string;
}

export interface ReportData {
  kendaraan_masuk: ReportMetric;
  kendaraan_keluar: ReportMetric;
  pendapatan_hari_ini: ReportMetricWithCurrency;
  total_gate_aktif: ReportMetric;
}

export interface ReportResponse {
  success: boolean;
  data: ReportData;
  timestamp: string;
}

export interface ReportQueryParams {
  date?: string;
  gate_id?: string;
}
