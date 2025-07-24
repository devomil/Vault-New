import React from 'react';
import { Zap, TrendingUp, TrendingDown, Minus, Clock } from 'lucide-react';

interface RealTimeMetric {
  id: string;
  name: string;
  value: number;
  timestamp: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  unit?: string;
  previousValue?: number;
}

interface RealTimeMetricsCardProps {
  metrics: RealTimeMetric[];
  title?: string;
  refreshInterval?: number;
  showTrends?: boolean;
}

const RealTimeMetricsCard: React.FC<RealTimeMetricsCardProps> = ({ 
  metrics, 
  title = "Real-time Metrics", 
  refreshInterval = 15,
  showTrends = true 
}) => {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'decreasing': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'text-green-600';
      case 'decreasing': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendDot = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'bg-green-500';
      case 'decreasing': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  };

  const calculateChange = (current: number, previous?: number) => {
    if (!previous || previous === 0) return null;
    return ((current - previous) / previous) * 100;
  };

  return (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Zap className="w-5 h-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500">
            Updates every {refreshInterval}s
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {metrics.map((metric) => {
          const changePercent = calculateChange(metric.value, metric.previousValue);
          
          return (
            <div key={metric.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${getTrendDot(metric.trend)}`}></div>
                <div>
                  <p className="font-medium text-gray-900">{metric.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatTimeAgo(metric.timestamp)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  <p className="text-lg font-bold text-gray-900">
                    {metric.unit || ''}{formatNumber(metric.value)}
                  </p>
                  {showTrends && getTrendIcon(metric.trend)}
                </div>
                {changePercent !== null && (
                  <p className={`text-sm font-medium ${getTrendColor(metric.trend)}`}>
                    {changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}%
                  </p>
                )}
                <p className={`text-sm font-medium ${getTrendColor(metric.trend)}`}>
                  {metric.trend}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Live Metrics: {metrics.length}</span>
          <span>
            Increasing: {metrics.filter(m => m.trend === 'increasing').length} | 
            Decreasing: {metrics.filter(m => m.trend === 'decreasing').length} | 
            Stable: {metrics.filter(m => m.trend === 'stable').length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RealTimeMetricsCard; 