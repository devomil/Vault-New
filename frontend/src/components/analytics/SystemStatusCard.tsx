import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, Activity, Clock, Wifi, WifiOff } from 'lucide-react';

interface SystemStatus {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning' | 'error';
  responseTime: number;
  uptime: number;
  lastCheck: string;
  endpoint: string;
}

interface SystemStatusCardProps {
  systems: SystemStatus[];
  title?: string;
  showDetails?: boolean;
}

const SystemStatusCard: React.FC<SystemStatusCardProps> = ({ 
  systems, 
  title = "System Status", 
  showDetails = true 
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-gray-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'offline': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getResponseTimeColor = (responseTime: number) => {
    if (responseTime < 200) return 'text-green-600';
    if (responseTime < 500) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getUptimeColor = (uptime: number) => {
    if (uptime >= 99.9) return 'text-green-600';
    if (uptime >= 99.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const overallStatus = systems.every(sys => sys.status === 'online') 
    ? 'online' 
    : systems.some(sys => sys.status === 'error') 
    ? 'error' 
    : 'warning';

  return (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusIcon(overallStatus)}
          <span className={`text-sm font-medium px-2 py-1 rounded-full ${getStatusColor(overallStatus)}`}>
            {overallStatus.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {systems.map((system) => (
          <div key={system.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center space-x-3">
              {getStatusIcon(system.status)}
              <div>
                <p className="font-medium text-gray-900">{system.name}</p>
                {showDetails && (
                  <p className="text-sm text-gray-500">{system.endpoint}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-4">
                <div>
                  <p className={`text-sm font-medium ${getResponseTimeColor(system.responseTime)}`}>
                    {system.responseTime}ms
                  </p>
                  <p className="text-xs text-gray-500">Response</p>
                </div>
                <div>
                  <p className={`text-sm font-medium ${getUptimeColor(system.uptime)}`}>
                    {system.uptime}%
                  </p>
                  <p className="text-xs text-gray-500">Uptime</p>
                </div>
                {showDetails && (
                  <div className="flex items-center space-x-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(system.lastCheck).toLocaleTimeString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showDetails && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Total Systems: {systems.length}</span>
            <span>
              Online: {systems.filter(s => s.status === 'online').length} | 
              Warning: {systems.filter(s => s.status === 'warning').length} | 
              Error: {systems.filter(s => s.status === 'error').length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemStatusCard; 