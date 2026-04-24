import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import type { KendaraanChartData } from 'src/types/chart';

interface KendaraanChartProps {
  data: KendaraanChartData;
}

function KendaraanChart({ data }: KendaraanChartProps): React.JSX.Element {
  const chartOptions = useMemo((): ApexOptions => {
    return {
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
        sparkline: {
          enabled: false,
        },
      },
      stroke: {
        curve: 'smooth',
        width: 2,
      },
      colors: ['#10b981', '#3b82f6'],
      markers: {
        size: 4,
        hover: {
          size: 6,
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
          text: 'Tanggal',
        },
      },
      yaxis: {
        title: {
          text: 'Jumlah Kendaraan',
        },
        min: 0,
      },
      grid: {
        borderColor: '#e5e7eb',
      },
      legend: {
        show: false,
      },
    };
  }, [data.labels]);

  const chartSeries = useMemo(() => {
    return [
      {
        name: 'Masuk',
        data: data.masuk,
      },
      {
        name: 'Keluar',
        data: data.keluar,
      },
    ];
  }, [data.masuk, data.keluar]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm text-foreground">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-emerald-500" />
          <span>Masuk</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-blue-500" />
          <span>Keluar</span>
        </div>
      </div>

      <Chart
        options={chartOptions}
        series={chartSeries}
        type="line"
        height={350}
      />
    </div>
  );
}

export default KendaraanChart;
