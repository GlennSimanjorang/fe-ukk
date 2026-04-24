export type ChartRange = 'weekly' | 'monthly';

export interface KendaraanChartData {
  labels: string[];
  masuk: number[];
  keluar: number[];
}

export interface KendaraanJamChartData {
  date: string;
  labels: string[];
  masuk: number[];
  keluar: number[];
}

export interface PendapatanChartData {
  labels: string[];
  pendapatan: number[];
  currency: string;
}

export interface ChartQueryParams {
  range: ChartRange;
  gate_id?: string;
}

export interface KendaraanJamChartQueryParams {
  date?: string;
}
