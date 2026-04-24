import React, { useState, useCallback } from 'react';
import { Card } from 'src/components/ui/card';
import { Input } from 'src/components/ui/input';
import { useAuth } from 'src/context/AuthContext';
import { Icon } from '@iconify/react';
import { useReportData } from 'src/hooks/useReportData';
import { useChartData } from 'src/hooks/useChartData';
import { useHourlyVehicleChart } from 'src/hooks/useHourlyVehicleChart';
import { formatCurrency } from 'src/lib/formatCurrency';
import StatCardSkeleton from 'src/components/ui/StatCardSkeleton';
import ChartSkeleton from 'src/components/ui/ChartSkeleton';
import RangeToggle from 'src/components/ui/RangeToggle';
import KendaraanChart from 'src/components/ui/KendaraanChart';
import KendaraanJamChart from 'src/components/ui/KendaraanJamChart';
import PendapatanChart from 'src/components/ui/PendapatanChart';
import type { ReportQueryParams } from 'src/types/report';
import type { ChartRange } from 'src/types/chart';

function getJakartaToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
  }).format(new Date());
}

function ParkingDashboard(): React.JSX.Element {
  const { user } = useAuth();
  const [params] = useState<ReportQueryParams>({});
  const [chartRange, setChartRange] = useState<ChartRange>('weekly');
  const [hourlyChartDate, setHourlyChartDate] = useState<string>(getJakartaToday());
  const { data, isLoading, error } = useReportData(params);
  const { kendaraanData, pendapatanData, isLoading: chartLoading, error: chartError } = useChartData({ range: chartRange });
  const {
    data: hourlyVehicleData,
    isLoading: hourlyChartLoading,
    error: hourlyChartError,
  } = useHourlyVehicleChart({ date: hourlyChartDate || undefined });

  const userName = user?.name ?? 'User';

 
  const handleChartRangeChange = useCallback((range: ChartRange): void => {
    setChartRange(range);
  }, []);

  const handleHourlyDateChange = useCallback((event: React.ChangeEvent<HTMLInputElement>): void => {
    setHourlyChartDate(event.target.value);
  }, []);

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Welcome Section */}
      <div className="col-span-12">
        <div className="relative flex items-center justify-between bg-lightsecondary dark:bg-slate-800 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
              <Icon icon="solar:user-bold" width={24} height={24} className="text-white" />
            </div>
            <div className="flex flex-col gap-0.5">
              <h5 className="card-title">Welcome back! {userName} 👋</h5>
              <p className="text-muted-foreground">Kelola sistem parkir Anda</p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && !isLoading && (
        <div className="col-span-12">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Icon icon="solar:danger-bold" width={20} height={20} className="text-red-600" />
              <div>
                <p className="text-red-800 dark:text-red-200 font-medium">Failed to load report</p>
                <p className="text-red-700 dark:text-red-300 text-sm">{error.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="col-span-12 lg:col-span-3 md:col-span-6">
        {isLoading ? (
          <StatCardSkeleton />
        ) : (
          <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Kendaraan Masuk</p>
                <h3 className="text-2xl font-bold mt-2">{data?.kendaraan_masuk.total ?? 0}</h3>
                <p className="text-xs text-green-600 mt-1">{data?.kendaraan_masuk.label ?? 'Hari ini'}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <Icon icon="solar:alt-arrow-down-bold" width={24} height={24} className="text-green-600" />
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="col-span-12 lg:col-span-3 md:col-span-6">
        {isLoading ? (
          <StatCardSkeleton />
        ) : (
          <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Kendaraan Keluar</p>
                <h3 className="text-2xl font-bold mt-2">{data?.kendaraan_keluar.total ?? 0}</h3>
                <p className="text-xs text-blue-600 mt-1">{data?.kendaraan_keluar.label ?? 'Hari ini'}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <Icon icon="solar:alt-arrow-up-bold" width={24} height={24} className="text-blue-600" />
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="col-span-12 lg:col-span-3 md:col-span-6">
        {isLoading ? (
          <StatCardSkeleton />
        ) : (
          <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Pendapatan</p>
                <h3 className="text-2xl font-bold mt-2">
                  {data?.pendapatan_hari_ini
                    ? formatCurrency(data.pendapatan_hari_ini.total, data.pendapatan_hari_ini.currency)
                    : 'Rp 0'}
                </h3>
                <p className="text-xs text-orange-600 mt-1">{data?.pendapatan_hari_ini.label ?? 'Hari ini'}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                <Icon icon="solar:wallet-bold" width={24} height={24} className="text-orange-600" />
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="col-span-12 lg:col-span-3 md:col-span-6">
        {isLoading ? (
          <StatCardSkeleton />
        ) : (
          <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Gate Aktif</p>
                <h3 className="text-2xl font-bold mt-2">{data?.total_gate_aktif.total ?? 0}</h3>
                <p className="text-xs text-purple-600 mt-1">{data?.total_gate_aktif.label ?? 'Total gate'}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                <Icon icon="solar:gate-bold" width={24} height={24} className="text-purple-600" />
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Laporan & Analitik Section */}
      <div className="col-span-12">
        <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Icon icon="solar:chart-2-bold" width={24} height={24} className="text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Laporan & Analitik</h3>
            </div>
            <RangeToggle value={chartRange} onChange={handleChartRangeChange} />
          </div>

          {/* Chart Error */}
          {chartError && !chartLoading && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Icon icon="solar:danger-bold" width={20} height={20} className="text-red-600" />
                <div>
                  <p className="text-red-800 dark:text-red-200 font-medium">Gagal memuat chart</p>
                  <p className="text-red-700 dark:text-red-300 text-sm">{chartError.message}</p>
                </div>
              </div>
            </div>
          )}

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Kendaraan Chart */}
            <div className="bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4">
              <h4 className="text-md font-semibold text-foreground mb-4">Kendaraan Masuk & Keluar</h4>
              {chartLoading ? (
                <ChartSkeleton />
              ) : kendaraanData ? (
                <KendaraanChart data={kendaraanData} />
              ) : null}
            </div>

            {/* Pendapatan Chart */}
            <div className="bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4">
              <h4 className="text-md font-semibold text-foreground mb-4">Pendapatan</h4>
              {chartLoading ? (
                <ChartSkeleton />
              ) : pendapatanData ? (
                <PendapatanChart data={pendapatanData} />
              ) : null}
            </div>
          </div>
        </Card>
      </div>

      <div className="col-span-12">
        <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
            <div className="flex items-center gap-3">
              <Icon icon="solar:clock-circle-bold" width={24} height={24} className="text-primary" />
              <div>
                <h3 className="text-lg font-semibold text-foreground">Kendaraan Per Jam</h3>
                <p className="text-sm text-muted-foreground">
                  Tren kendaraan masuk dan keluar berdasarkan jam untuk tanggal yang dipilih
                </p>
              </div>
            </div>

            <div className="w-full md:w-56">
              <Input
                type="date"
                value={hourlyChartDate}
                onChange={handleHourlyDateChange}
                max={getJakartaToday()}
                aria-label="Pilih tanggal chart kendaraan per jam"
              />
            </div>
          </div>

          {hourlyChartError && !hourlyChartLoading && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Icon icon="solar:danger-bold" width={20} height={20} className="text-red-600" />
                <div>
                  <p className="text-red-800 dark:text-red-200 font-medium">Gagal memuat chart kendaraan per jam</p>
                  <p className="text-red-700 dark:text-red-300 text-sm">{hourlyChartError.message}</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4">
            <div className="flex flex-col gap-1 mb-4">
              <h4 className="text-md font-semibold text-foreground">Distribusi Jam Masuk & Keluar</h4>
              <p className="text-sm text-muted-foreground">
                Tanggal data: {hourlyVehicleData?.date ?? hourlyChartDate}
              </p>
            </div>

            {hourlyChartLoading ? (
              <ChartSkeleton />
            ) : hourlyVehicleData ? (
              <KendaraanJamChart data={hourlyVehicleData} />
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ParkingDashboard;
