import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package, ShoppingCart, Globe,
  Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus, Calendar, Bell, Brain, Lightbulb,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw, Percent,
  Database, Server, Network, Cpu, HardDrive, Wifi, WifiOff, Activity as ActivityIcon, Shield as ShieldIcon
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface SystemService {
  id: string;
  name: string;
  type: 'api' | 'database' | 'cache' | 'queue' | 'storage';
  status: 'healthy' | 'warning' | 'error' | 'offline';
  endpoint: string;
  responseTime: number;
  uptime: number;
  lastCheck: string;
  metrics: ServiceMetrics;
}

interface ServiceMetrics {
  requestsPerMinute: number;
  errorRate: number;
  averageResponseTime: number;
  activeConnections: number;
  memoryUsage: number;
  cpuUsage: number;
}

interface DataSource {
  id: string;
  name: string;
  type: 'marketplace' | 'vendor' | 'order' | 'inventory' | 'financial';
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  lastSync: string;
  syncFrequency: number; // in minutes
  dataVolume: number;
  recordCount: number;
  lastRecord: string;
}

interface DataFlow {
  id: string;
  sourceId: string;
  targetId: string;
  name: string;
  status: 'active' | 'paused' | 'error';
  throughput: number; // records per minute
  latency: number; // milliseconds
  errorCount: number;
  lastProcessed: string;
}

interface SecurityEvent {
  id: string;
  type: 'authentication' | 'authorization' | 'data_access' | 'system_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: string;
  source: string;
  resolved: boolean;
}

const SystemIntegrationPage: React.FC = () => {
  const [services, setServices] = useState<SystemService[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [dataFlows, setDataFlows] = useState<DataFlow[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedServiceType, setSelectedServiceType] = useState<string>('all');
  const [selectedDataSourceType, setSelectedDataSourceType] = useState<string>('all');
  const [showSecurityEvents, setShowSecurityEvents] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Mock data
  const servicesData: SystemService[] = [
    {
      id: '1',
      name: 'Analytics API Gateway',
      type: 'api',
      status: 'healthy',
      endpoint: '/api/v1/analytics',
      responseTime: 45,
      uptime: 99.98,
      lastCheck: '2024-01-20T10:30:00Z',
      metrics: {
        requestsPerMinute: 1250,
        errorRate: 0.02,
        averageResponseTime: 45,
        activeConnections: 85,
        memoryUsage: 65,
        cpuUsage: 45
      }
    },
    {
      id: '2',
      name: 'Analytics Data Warehouse',
      type: 'database',
      status: 'healthy',
      endpoint: 'postgresql://analytics-db',
      responseTime: 12,
      uptime: 99.99,
      lastCheck: '2024-01-20T10:30:00Z',
      metrics: {
        requestsPerMinute: 850,
        errorRate: 0.01,
        averageResponseTime: 12,
        activeConnections: 120,
        memoryUsage: 78,
        cpuUsage: 35
      }
    },
    {
      id: '3',
      name: 'Redis Cache Cluster',
      type: 'cache',
      status: 'warning',
      endpoint: 'redis://cache-cluster',
      responseTime: 2,
      uptime: 99.95,
      lastCheck: '2024-01-20T10:30:00Z',
      metrics: {
        requestsPerMinute: 5000,
        errorRate: 0.05,
        averageResponseTime: 2,
        activeConnections: 200,
        memoryUsage: 85,
        cpuUsage: 25
      }
    },
    {
      id: '4',
      name: 'Message Queue System',
      type: 'queue',
      status: 'healthy',
      endpoint: 'rabbitmq://message-queue',
      responseTime: 8,
      uptime: 99.97,
      lastCheck: '2024-01-20T10:30:00Z',
      metrics: {
        requestsPerMinute: 750,
        errorRate: 0.01,
        averageResponseTime: 8,
        activeConnections: 45,
        memoryUsage: 45,
        cpuUsage: 30
      }
    },
    {
      id: '5',
      name: 'Data Storage System',
      type: 'storage',
      status: 'healthy',
      endpoint: 's3://analytics-storage',
      responseTime: 150,
      uptime: 99.99,
      lastCheck: '2024-01-20T10:30:00Z',
      metrics: {
        requestsPerMinute: 300,
        errorRate: 0.01,
        averageResponseTime: 150,
        activeConnections: 25,
        memoryUsage: 55,
        cpuUsage: 20
      }
    }
  ];

  const dataSourcesData: DataSource[] = [
    {
      id: '1',
      name: 'Amazon Marketplace API',
      type: 'marketplace',
      status: 'connected',
      lastSync: '2024-01-20T10:25:00Z',
      syncFrequency: 15,
      dataVolume: 2500000,
      recordCount: 125000,
      lastRecord: '2024-01-20T10:25:00Z'
    },
    {
      id: '2',
      name: 'Walmart Marketplace API',
      type: 'marketplace',
      status: 'connected',
      lastSync: '2024-01-20T10:20:00Z',
      syncFrequency: 15,
      dataVolume: 1800000,
      recordCount: 95000,
      lastRecord: '2024-01-20T10:20:00Z'
    },
    {
      id: '3',
      name: 'Ingram Micro Vendor API',
      type: 'vendor',
      status: 'syncing',
      lastSync: '2024-01-20T10:28:00Z',
      syncFrequency: 30,
      dataVolume: 3200000,
      recordCount: 180000,
      lastRecord: '2024-01-20T10:28:00Z'
    },
    {
      id: '4',
      name: 'Order Processing System',
      type: 'order',
      status: 'connected',
      lastSync: '2024-01-20T10:30:00Z',
      syncFrequency: 5,
      dataVolume: 850000,
      recordCount: 45000,
      lastRecord: '2024-01-20T10:30:00Z'
    },
    {
      id: '5',
      name: 'Financial Data System',
      type: 'financial',
      status: 'connected',
      lastSync: '2024-01-20T10:30:00Z',
      syncFrequency: 10,
      dataVolume: 1200000,
      recordCount: 75000,
      lastRecord: '2024-01-20T10:30:00Z'
    }
  ];

  const dataFlowsData: DataFlow[] = [
    {
      id: '1',
      sourceId: '1',
      targetId: '2',
      name: 'Marketplace → Data Warehouse',
      status: 'active',
      throughput: 850,
      latency: 45,
      errorCount: 2,
      lastProcessed: '2024-01-20T10:30:00Z'
    },
    {
      id: '2',
      sourceId: '3',
      targetId: '2',
      name: 'Vendor → Data Warehouse',
      status: 'active',
      throughput: 650,
      latency: 38,
      errorCount: 1,
      lastProcessed: '2024-01-20T10:30:00Z'
    },
    {
      id: '3',
      sourceId: '4',
      targetId: '2',
      name: 'Orders → Analytics',
      status: 'active',
      throughput: 1200,
      latency: 12,
      errorCount: 0,
      lastProcessed: '2024-01-20T10:30:00Z'
    },
    {
      id: '4',
      sourceId: '5',
      targetId: '2',
      name: 'Financial → Analytics',
      status: 'active',
      throughput: 450,
      latency: 25,
      errorCount: 1,
      lastProcessed: '2024-01-20T10:30:00Z'
    }
  ];

  const securityEventsData: SecurityEvent[] = [
    {
      id: '1',
      type: 'authentication',
      severity: 'low',
      description: 'Failed login attempt from unknown IP',
      timestamp: '2024-01-20T10:25:00Z',
      source: '192.168.1.100',
      resolved: true
    },
    {
      id: '2',
      type: 'data_access',
      severity: 'medium',
      description: 'Unusual data access pattern detected',
      timestamp: '2024-01-20T10:20:00Z',
      source: 'analytics-service',
      resolved: false
    },
    {
      id: '3',
      type: 'system_change',
      severity: 'low',
      description: 'Configuration update applied',
      timestamp: '2024-01-20T10:15:00Z',
      source: 'admin-panel',
      resolved: true
    }
  ];

  const serviceHealthData = {
    labels: ['API Gateway', 'Data Warehouse', 'Cache Cluster', 'Message Queue', 'Storage'],
    datasets: [{
      label: 'Uptime %',
      data: [99.98, 99.99, 99.95, 99.97, 99.99],
      backgroundColor: ['#10B981', '#10B981', '#F59E0B', '#10B981', '#10B981'],
      borderColor: ['#059669', '#059669', '#D97706', '#059669', '#059669'],
      borderWidth: 2
    }]
  };

  const dataFlowThroughputData = {
    labels: ['Marketplace → DW', 'Vendor → DW', 'Orders → Analytics', 'Financial → Analytics'],
    datasets: [{
      label: 'Throughput (records/min)',
      data: [850, 650, 1200, 450],
      backgroundColor: '#3B82F6',
      borderColor: '#2563EB',
      borderWidth: 2
    }]
  };

  const systemPerformanceData = {
    labels: ['API Gateway', 'Data Warehouse', 'Cache Cluster', 'Message Queue', 'Storage'],
    datasets: [{
      label: 'Response Time (ms)',
      data: [45, 12, 2, 8, 150],
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setServices(servicesData);
      setDataSources(dataSourcesData);
      setDataFlows(dataFlowsData);
      setSecurityEvents(securityEventsData);
      setLoading(false);
    };

    loadData();

    // Auto-refresh every 30 seconds if enabled
    if (autoRefresh) {
      const interval = setInterval(() => {
        loadData();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'connected':
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'warning':
      case 'syncing':
        return 'text-yellow-600 bg-yellow-100';
      case 'error':
      case 'disconnected':
      case 'paused':
        return 'text-red-600 bg-red-100';
      case 'offline':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-100';
      case 'high':
        return 'text-orange-600 bg-orange-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getServiceIcon = (type: string) => {
    switch (type) {
      case 'api':
        return <Server className="w-4 h-4" />;
      case 'database':
        return <Database className="w-4 h-4" />;
      case 'cache':
        return <Cpu className="w-4 h-4" />;
      case 'queue':
        return <Network className="w-4 h-4" />;
      case 'storage':
        return <HardDrive className="w-4 h-4" />;
      default:
        return <Server className="w-4 h-4" />;
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const filteredServices = services.filter(service => {
    const matchesType = selectedServiceType === 'all' || service.type === selectedServiceType;
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const filteredDataSources = dataSources.filter(source => {
    const matchesType = selectedDataSourceType === 'all' || source.type === selectedDataSourceType;
    const matchesSearch = source.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Integration</h1>
          <p className="text-gray-600">Unified analytics API and data governance</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
              autoRefresh ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {autoRefresh ? <ActivityIcon className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span>{autoRefresh ? 'Auto Refresh On' : 'Auto Refresh Off'}</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Now</span>
          </button>
        </div>
      </div>

      {/* Security Events */}
      {showSecurityEvents && securityEvents.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <ShieldIcon className="w-5 h-5 text-red-500" />
              <span>Security Events</span>
            </h2>
            <button
              onClick={() => setShowSecurityEvents(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {securityEvents.map(event => (
              <div
                key={event.id}
                className={`p-4 rounded-lg border-l-4 ${
                  event.severity === 'critical' ? 'border-red-500 bg-red-50' :
                  event.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                  event.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-green-500 bg-green-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-sm font-medium text-gray-900">{event.description}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(event.severity)}`}>
                        {event.severity}
                      </span>
                    </div>
                    <div className="flex space-x-4 text-xs text-gray-500">
                      <span>Type: {event.type}</span>
                      <span>Source: {event.source}</span>
                      <span>{new Date(event.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {event.resolved ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {Math.round(services.reduce((acc, service) => acc + service.uptime, 0) / services.length * 100) / 100}%
          </div>
          <p className="text-sm text-gray-600 mt-1">Average uptime</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Data Sources</h3>
            <Database className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {dataSources.filter(source => source.status === 'connected').length}/{dataSources.length}
          </div>
          <p className="text-sm text-gray-600 mt-1">Connected sources</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Data Flow</h3>
            <Network className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {dataFlows.filter(flow => flow.status === 'active').length}/{dataFlows.length}
          </div>
          <p className="text-sm text-gray-600 mt-1">Active flows</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Data</h3>
            <HardDrive className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-3xl font-bold text-orange-600">
            {formatBytes(dataSources.reduce((acc, source) => acc + source.dataVolume, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Processed data</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Service Health Status" className="bg-white rounded-lg shadow p-6">
          <BarChart data={serviceHealthData} />
        </ChartContainer>
        <ChartContainer title="Data Flow Throughput" className="bg-white rounded-lg shadow p-6">
          <BarChart data={dataFlowThroughputData} />
        </ChartContainer>
      </div>

      <ChartContainer title="System Performance" className="bg-white rounded-lg shadow p-6">
        <LineChart data={systemPerformanceData} />
      </ChartContainer>

      {/* Services List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">System Services</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Response Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Uptime
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Load
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredServices.map(service => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getServiceIcon(service.type)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{service.name}</div>
                        <div className="text-sm text-gray-500">{service.endpoint}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(service.status)}`}>
                      {service.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{service.responseTime}ms</div>
                    <div className="text-xs text-gray-500">
                      {service.metrics.requestsPerMinute} req/min
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{service.uptime}%</div>
                    <div className="text-xs text-gray-500">
                      Last: {new Date(service.lastCheck).toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-2">
                      <div className="text-xs">
                        <div>CPU: {service.metrics.cpuUsage}%</div>
                        <div>Mem: {service.metrics.memoryUsage}%</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Sources List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Data Sources</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Sync
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data Volume
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Records
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDataSources.map(source => (
                <tr key={source.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{source.name}</div>
                      <div className="text-sm text-gray-500">{source.type}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(source.status)}`}>
                      {source.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(source.lastSync).toLocaleTimeString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      Every {source.syncFrequency} min
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatBytes(source.dataVolume)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatNumber(source.recordCount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SystemIntegrationPage; 