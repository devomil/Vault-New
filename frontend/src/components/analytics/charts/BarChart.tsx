import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BarChartProps {
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string | string[];
      borderColor?: string | string[];
      borderWidth?: number;
    }[];
  };
  title?: string;
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  currency?: boolean;
  percentage?: boolean;
  horizontal?: boolean;
}

const BarChart: React.FC<BarChartProps> = ({
  data,
  title,
  height = 300,
  showLegend = true,
  showGrid = true,
  currency = false,
  percentage = false,
  horizontal = false,
}) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' as const : 'x' as const,
    plugins: {
      legend: {
        display: showLegend,
        position: 'top' as const,
      },
      title: {
        display: !!title,
        text: title,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (currency) {
              label += new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
              }).format(context.parsed.y || context.parsed.x);
            } else if (percentage) {
              label += (context.parsed.y || context.parsed.x).toFixed(1) + '%';
            } else {
              label += new Intl.NumberFormat('en-US').format(context.parsed.y || context.parsed.x);
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        display: !horizontal,
        grid: {
          display: showGrid && !horizontal,
        },
        ticks: {
          callback: function(value: any) {
            if (currency) {
              return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(value);
            } else if (percentage) {
              return value.toFixed(1) + '%';
            } else {
              return new Intl.NumberFormat('en-US').format(value);
            }
          }
        }
      },
      y: {
        display: horizontal,
        grid: {
          display: showGrid && horizontal,
        },
        ticks: {
          callback: function(value: any) {
            if (currency) {
              return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(value);
            } else if (percentage) {
              return value.toFixed(1) + '%';
            } else {
              return new Intl.NumberFormat('en-US').format(value);
            }
          }
        }
      },
    },
  };

  return (
    <div style={{ height: `${height}px` }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default BarChart; 