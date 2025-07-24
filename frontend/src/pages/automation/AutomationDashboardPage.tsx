import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  RefreshCw, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Play,
  Pause,
  Settings,
  BarChart3,
  Calendar,
  Download,
  Eye,
  Filter,
  Search,
  Zap,
  Database,
  Globe,
  Package,
  Bell,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

interface AutomationStatus {
  id: string;
  name: string;
  type: 'vendor_sync' | 'marketplace_monitoring' | 'price_protection' | 'listing_automation';
  status: 'running' | 'idle' | 'error' | 'paused';
  lastRun: string;
  nextRun: string;
  duration: number;
  successRate: number;
  errorCount: number;
}

interface SyncStatus {
  id: string;
  vendorName: string;
  syncType: 'full' | 'incremental' | 'manual';
  status: 'in_progress' | 'completed' | 'failed' | 'pending';
  progress: number;
  startTime: string;
  estimatedCompletion: string;
  productsProcessed: number;
  productsTotal: number;
  errors: string[];
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  source: string;
  timestamp: string;
  acknowledged: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface JobHistory {
  id: string;
  jobType: string;
  jobName: string;
  status: 'success' | 'failed' | 'running' | 'cancelled';
  startTime: string;
  endTime?: string;
  duration?: number;
  details: {
    itemsProcessed: number;
    errors: number;
    warnings: number;
  };
  logFile?: string;
}

interface PerformanceMetrics {
  totalJobs: number;
  successfulJobs: number;
  failedJobs: number;
  averageJobTime: number;
  uptime: number;
  activeAutomations: number;
  totalAlerts: number;
  criticalAlerts: number;
}

const AutomationDashboardPage: React.FC = () => {
  const [automationStatus, setAutomationStatus] = useState<AutomationStatus[]>([]);
  const [syncStatus, setSyncStatus] = useState<SyncStatus[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [jobHistory, setJobHistory] = useState<JobHistory[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock automation status data
      const mockAutomationStatus: AutomationStatus[] = [
        {
          id: '1',
          name: 'Vendor Sync Automation',
          type: 'vendor_sync',
          status: 'running',
          lastRun: '2025-01-14T10:30:00Z',
          nextRun: '2025-01-15T10:30:00Z',
          duration: 1800,
          successRate: 95.2,
          errorCount: 3
        },
        {
          id: '2',
          name: 'Marketplace Monitoring',
          type: 'marketplace_monitoring',
          status: 'idle',
          lastRun: '2025-01-14T09:00:00Z',
          nextRun: '2025-01-14T10:00:00Z',
          duration: 300,
          successRate: 98.7,
          errorCount: 1
        },
        {
          id: '3',
          name: 'Price Protection Engine',
          type: 'price_protection',
          status: 'running',
          lastRun: '2025-01-14T10:15:00Z',
          nextRun: '2025-01-14T11:15:00Z',
          duration: 600,
          successRate: 99.1,
          errorCount: 0
        }
      ];

      // Mock sync status data
      const mockSyncStatus: SyncStatus[] = [
        {
          id: '1',
          vendorName: 'Ingram Micro',
          syncType: 'incremental',
          status: 'in_progress',
          progress: 65,
          startTime: '2025-01-14T10:30:00Z',
          estimatedCompletion: '2025-01-14T10:33:00Z',
          productsProcessed: 6500,
          productsTotal: 10000,
          errors: []
        },
        {
          id: '2',
          vendorName: 'Tech Data',
          syncType: 'full',
          status: 'completed',
          progress: 100,
          startTime: '2025-01-14T09:00:00Z',
          estimatedCompletion: '2025-01-14T09:15:00Z',
          productsProcessed: 15000,
          productsTotal: 15000,
          errors: ['Connection timeout on 3 products']
        }
      ];

      // Mock alerts data
      const mockAlerts: Alert[] = [
        {
          id: '1',
          type: 'error',
          title: 'Vendor Sync Failed',
          message: 'Failed to sync with D&H Distributing due to authentication error',
          source: 'vendor_sync',
          timestamp: '2025-01-14T10:25:00Z',
          acknowledged: false,
          priority: 'high'
        },
        {
          id: '2',
          type: 'warning',
          title: 'Price Violation Detected',
          message: 'Product DELL-5520-001 price dropped below MAP threshold',
          source: 'price_protection',
          timestamp: '2025-01-14T10:20:00Z',
          acknowledged: true,
          priority: 'medium'
        },
        {
          id: '3',
          type: 'info',
          title: 'Sync Completed',
          message: 'Successfully synced 15,000 products from Tech Data',
          source: 'vendor_sync',
          timestamp: '2025-01-14T09:15:00Z',
          acknowledged: false,
          priority: 'low'
        }
      ];

      // Mock job history data
      const mockJobHistory: JobHistory[] = [
        {
          id: '1',
          jobType: 'vendor_sync',
          jobName: 'Ingram Micro Sync',
          status: 'running',
          startTime: '2025-01-14T10:30:00Z',
          details: {
            itemsProcessed: 6500,
            errors: 0,
            warnings: 2
          }
        },
        {
          id: '2',
          jobType: 'vendor_sync',
          jobName: 'Tech Data Sync',
          status: 'success',
          startTime: '2025-01-14T09:00:00Z',
          endTime: '2025-01-14T09:15:00Z',
          duration: 900,
          details: {
            itemsProcessed: 15000,
            errors: 1,
            warnings: 0
          },
          logFile: 'techdata_sync_20250114.log'
        },
        {
          id: '3',
          jobType: 'price_protection',
          jobName: 'Price Protection Scan',
          status: 'success',
          startTime: '2025-01-14T10:15:00Z',
          endTime: '2025-01-14T10:25:00Z',
          duration: 600,
          details: {
            itemsProcessed: 5000,
            errors: 0,
            warnings: 3
          }
        }
      ];

      // Mock metrics data
      const mockMetrics: PerformanceMetrics = {
        totalJobs: 45,
        successfulJobs: 42,
        failedJobs: 3,
        averageJobTime: 450,
        uptime: 99.8,
        activeAutomations: 3,
        totalAlerts: 8,
        criticalAlerts: 1
      };

      setAutomationStatus(mockAutomationStatus);
      setSyncStatus(mockSyncStatus);
      setAlerts(mockAlerts);
      setJobHistory(mockJobHistory);
      setMetrics(mockMetrics);
      setLoading(false);
    };

    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
      case 'success':
      case 'completed': return 'text-green-600 bg-green-100';
      case 'idle':
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'error':
      case 'failed': return 'text-red-600 bg-red-100';
      case 'paused':
      case 'cancelled': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'error': return <XCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'info': return <CheckCircle className="h-4 w-4" />;
      case 'success': return <CheckCircle className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const toggleAutomation = (id: string) => {
    console.log(`Toggling automation ${id}`);
  };

  const acknowledgeAlert = (id: string) => {
    console.log(`Acknowledging alert ${id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading Automation Dashboard...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automation Dashboard</h1>
          <p className="text-gray-600">Real-time monitoring of automation workflows and system performance</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </button>
        </div>
      </div>

      {/* Performance Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Automations</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activeAutomations}</p>
              </div>
              <div className="p-3 rounded-full bg-green-500">
                <Zap className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">System uptime: {metrics.uptime}%</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Job Success Rate</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round((metrics.successfulJobs / metrics.totalJobs) * 100)}%
                </p>
              </div>
              <div className="p-3 rounded-full bg-blue-500">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">{metrics.successfulJobs}/{metrics.totalJobs} jobs</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.totalAlerts}</p>
              </div>
              <div className="p-3 rounded-full bg-orange-500">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">{metrics.criticalAlerts} critical</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Job Time</p>
                <p className="text-2xl font-bold text-purple-600">{Math.round(metrics.averageJobTime / 60)}m</p>
              </div>
              <div className="p-3 rounded-full bg-purple-500">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Last 24 hours</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'automation', name: 'Automation Status', icon: Activity },
              { id: 'sync', name: 'Sync Status', icon: RefreshCw },
              { id: 'alerts', name: 'Alerts', icon: Bell },
              { id: 'history', name: 'Job History', icon: Calendar }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Automation Status */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Automation Status</h3>
                  <div className="space-y-3">
                    {automationStatus.map((automation) => (
                      <div key={automation.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{automation.name}</p>
                          <p className="text-xs text-gray-500">
                            Success: {automation.successRate}% • Errors: {automation.errorCount}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(automation.status)}`}>
                            {automation.status}
                          </span>
                          <button
                            onClick={() => toggleAutomation(automation.id)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            {automation.status === 'running' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Alerts */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Alerts</h3>
                  <div className="space-y-3">
                    {alerts.slice(0, 3).map((alert) => (
                      <div key={alert.id} className="flex items-start space-x-3 p-3 bg-white rounded-lg border">
                        {getAlertTypeIcon(alert.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                          <p className="text-xs text-gray-500">{alert.message}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getPriorityColor(alert.priority)}`}>
                              {alert.priority}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(alert.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        {!alert.acknowledged && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Automation Status Tab */}
          {activeTab === 'automation' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Automation Status</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Types</option>
                    <option>Vendor Sync</option>
                    <option>Marketplace Monitoring</option>
                    <option>Price Protection</option>
                    <option>Listing Automation</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Automation
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Run
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Next Run
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Success Rate
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {automationStatus.map((automation) => (
                      <tr key={automation.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{automation.name}</div>
                          <div className="text-sm text-gray-500">{automation.type.replace('_', ' ')}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(automation.status)}`}>
                            {automation.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(automation.lastRun).toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(automation.nextRun).toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full" 
                                style={{ width: `${automation.successRate}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {automation.successRate}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => toggleAutomation(automation.id)}
                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                          >
                            {automation.status === 'running' ? 'Pause' : 'Start'}
                          </button>
                          <button className="text-gray-600 hover:text-gray-900">Configure</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sync Status Tab */}
          {activeTab === 'sync' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Sync Status</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh All
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {syncStatus.map((sync) => (
                  <div key={sync.id} className="bg-white p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900">{sync.vendorName}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(sync.status)}`}>
                        {sync.status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    {sync.status === 'in_progress' && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{sync.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${sync.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      <div>Type: {sync.syncType}</div>
                      <div>Products: {sync.productsProcessed.toLocaleString()}/{sync.productsTotal.toLocaleString()}</div>
                      <div>Started: {new Date(sync.startTime).toLocaleTimeString()}</div>
                      {sync.estimatedCompletion && (
                        <div>ETA: {new Date(sync.estimatedCompletion).toLocaleTimeString()}</div>
                      )}
                    </div>
                    
                    {sync.errors.length > 0 && (
                      <div className="mt-3 p-2 bg-red-50 rounded text-xs text-red-600">
                        {sync.errors[0]}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alerts Tab */}
          {activeTab === 'alerts' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">System Alerts</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Types</option>
                    <option>Error</option>
                    <option>Warning</option>
                    <option>Info</option>
                  </select>
                  <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                    Acknowledge All
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-3 p-4 bg-white rounded-lg border">
                    {getAlertTypeIcon(alert.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">{alert.title}</h4>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getPriorityColor(alert.priority)}`}>
                          {alert.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <span>Source: {alert.source}</span>
                        <span>{new Date(alert.timestamp).toLocaleString()}</span>
                        {alert.acknowledged && (
                          <span className="text-green-600">✓ Acknowledged</span>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                      <button className="text-gray-600 hover:text-gray-900">
                        <Settings className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Job History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Job History</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Jobs</option>
                    <option>Vendor Sync</option>
                    <option>Price Protection</option>
                    <option>Listing Automation</option>
                  </select>
                  <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Job
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Start Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Items Processed
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {jobHistory.map((job) => (
                      <tr key={job.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{job.jobName}</div>
                          <div className="text-sm text-gray-500">{job.jobType}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(job.startTime).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {job.duration ? `${Math.round(job.duration / 60)}m` : 'Running...'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{job.details.itemsProcessed.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">
                            {job.details.errors} errors, {job.details.warnings} warnings
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          {job.logFile && (
                            <button className="text-gray-600 hover:text-gray-900">Logs</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutomationDashboardPage; 