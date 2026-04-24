import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import type { PendapatanChartData } from 'src/types/chart';
import { formatCurrency } from 'src/lib/formatCurrency';

interface PendapatanChartProps {
  data: PendapatanChartData;
}

function PendapatanChart({ data }: PendapatanChartProps): React.JSX.Element {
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
      colors: ['#f59e0b'],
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
          formatter: (value: number) => formatCurrency(value, data.currency),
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
          text: 'Pendapatan',
        },
        min: 0,
      },
      grid: {
        borderColor: '#e5e7eb',
      },
      legend: {
        position: 'top' as const,
        horizontalAlign: 'right' as const,
      },
    };
  }, [data.labels, data.currency]);

  const chartSeries = useMemo(() => {
    return [
      {
        name: 'Pendapatan',
        data: data.pendapatan,
      },
    ];
  }, [data.pendapatan]);

  return (
    <Chart
      options={chartOptions}
      series={chartSeries}
      type="line"
      height={350}
    />
  );
}

export default PendapatanChart;
