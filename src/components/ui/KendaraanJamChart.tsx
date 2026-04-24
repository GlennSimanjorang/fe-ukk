import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import type { KendaraanJamChartData } from 'src/types/chart';

interface KendaraanJamChartProps {
  data: KendaraanJamChartData;
}

function KendaraanJamChart({
  data,
}: KendaraanJamChartProps): React.JSX.Element {
  const chartOptions = useMemo(
    (): ApexOptions => ({
      chart: {
        type: 'line',
        toolbar: {
          show: true,
          tools: {
            download: true,
            selection: true,
            zoom: true,
            zoomin: true,
            zoomout: true,
            pan: true,
          },
        },
      },
      stroke: {
        curve: 'smooth',
        width: 3,
      },
      colors: ['#22c55e', '#0ea5e9'],
      markers: {
        size: 3,
        hover: {
          size: 5,
        },
      },
      tooltip: {
        enabled: true,
        theme: 'dark',
        x: {
          show: true,
        },
        y: {
          formatter: (value: number) => `${value} kendaraan`,
        },
      },
      xaxis: {
        categories: data.labels,
        title: {
          text: 'Jam',
        },
      },
      yaxis: {
        title: {
          text: 'Jumlah Kendaraan',
        },
        min: 0,
        forceNiceScale: true,
      },
      grid: {
        borderColor: '#e5e7eb',
        strokeDashArray: 4,
      },
      legend: {
        show: false,
      },
    }),
    [data.labels]
  );

  const chartSeries = useMemo(
    () => [
      {
        name: 'Masuk',
        data: data.masuk,
      },
      {
        name: 'Keluar',
        data: data.keluar,
      },
    ],
    [data.keluar, data.masuk]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm text-foreground">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-green-500" />
          <span>Masuk</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-sky-500" />
          <span>Keluar</span>
        </div>
      </div>

      <Chart
        options={chartOptions}
        series={chartSeries}
        type="line"
        height={360}
      />
    </div>
  );
}

export default KendaraanJamChart;
