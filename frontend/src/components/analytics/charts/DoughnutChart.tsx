import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

interface DoughnutChartProps {
  data: {
    labels: string[];
    datasets: {
      label?: string;
      data: number[];
      backgroundColor?: string | string[];
      borderColor?: string | string[];
      borderWidth?: number;
    }[];
  };
  title?: string;
  height?: number;
  showLegend?: boolean;
  currency?: boolean;
  percentage?: boolean;
  cutout?: string;
}

const DoughnutChart: React.FC<DoughnutChartProps> = ({
  data,
  title,
  height = 300,
  showLegend = true,
  currency = false,
  percentage = false,
  cutout = '60%',
}) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: showLegend,
        position: 'bottom' as const,
      },
      title: {
        display: !!title,
        text: title,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            
            let formattedValue = '';
            if (currency) {
              formattedValue = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
              }).format(value);
            } else if (percentage) {
              formattedValue = value.toFixed(1) + '%';
            } else {
              formattedValue = new Intl.NumberFormat('en-US').format(value);
            }
            
            return `${label}: ${formattedValue} (${percentage}%)`;
          }
        }
      }
    },
    cutout: cutout,
  };

  return (
    <div style={{ height: `${height}px` }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default DoughnutChart; 