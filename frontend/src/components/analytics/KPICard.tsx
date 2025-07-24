import React from 'react';
import { TrendingUp, TrendingDown, Minus, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

interface KPICardProps {
  metric: {
    id: string;
    name: string;
    value: number;
    previousValue: number;
    change: number;
    changePercent: number;
    trend: 'up' | 'down' | 'stable';
    status: 'success' | 'warning' | 'error' | 'info';
    icon: React.ComponentType<{ className?: string }>;
    unit: string;
    target?: number;
    lastUpdated: string;
  };
  onCardClick?: () => void;
}

const KPICard: React.FC<KPICardProps> = ({ metric, onCardClick }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-700';
      case 'warning': return 'bg-yellow-100 text-yellow-700';
      case 'error': return 'bg-red-100 text-red-700';
      case 'info': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      default: return <Info className="w-4 h-4 text-gray-500" />;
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

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const IconComponent = metric.icon;

  return (
    <div 
      className={`bg-white rounded-lg border p-6 hover:shadow-lg transition-all duration-200 ${
        onCardClick ? 'cursor-pointer' : ''
      }`}
      onClick={onCardClick}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg ${getStatusColor(metric.status)}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-gray-600">{metric.name}</span>
        </div>
        {getTrendIcon(metric.trend)}
      </div>
      
      <div className="space-y-2">
        <div className="text-3xl font-bold text-gray-900">
          {metric.unit}{formatNumber(metric.value)}
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`text-sm font-medium ${
            metric.changePercent > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {formatPercentage(metric.changePercent)}
          </span>
          <span className="text-sm text-gray-500">
            vs previous period
          </span>
        </div>
        
        {metric.target && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Target: {metric.unit}{formatNumber(metric.target)}
            </span>
            <div className="w-16 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Last updated: {new Date(metric.lastUpdated).toLocaleTimeString()}</span>
          {getStatusIcon(metric.status)}
        </div>
      </div>
    </div>
  );
};

export default KPICard; 