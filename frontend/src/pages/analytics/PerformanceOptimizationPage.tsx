import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package, ShoppingCart, Globe,
  Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus, Calendar, Bell, Brain, Lightbulb,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw, Percent,
  Gauge, Zap as ZapIcon, Cpu, HardDrive, Database, Activity as ActivityIcon, TrendingUp as TrendingUpIcon2
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface PerformanceMetric {
  id: string;
  name: string;
  category: 'query' | 'cache' | 'storage' | 'network' | 'system';
  currentValue: number;
  previousValue: number;
  change: number;
  changePercent: number;
  unit: string;
  threshold: number;
  status: 'optimal' | 'warning' | 'critical';
  lastUpdated: string;
  trends: PerformanceTrend[];
}

interface PerformanceTrend {
  id: string;
  metricId: string;
  timestamp: string;
  value: number;
  threshold: number;
}

interface QueryPerformance {
  id: string;
  query: string;
  category: string;
  executionTime: number;
  previousTime: number;
  improvement: number;
  frequency: number;
  lastExecuted: string;
  status: 'optimized' | 'needs_optimization' | 'critical';
  recommendations: string[];
}

interface CachePerformance {
  id: string;
  name: string;
  type: 'redis' | 'memory' | 'database';
  hitRate: number;
  missRate: number;
  size: number;
  maxSize: number;
  evictions: number;
  lastOptimized: string;
  status: 'optimal' | 'needs_optimization' | 'critical';
}

interface LoadBalancer {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'error';
  activeConnections: number;
  totalRequests: number;
  responseTime: number;
  errorRate: number;
  lastCheck: string;
  instances: LoadBalancerInstance[];
}

interface LoadBalancerInstance {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'error';
  health: number;
  load: number;
  responseTime: number;
}

const PerformanceOptimizationPage: React.FC = () => {
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetric[]>([]);
  const [queryPerformance, setQueryPerformance] = useState<QueryPerformance[]>([]);
  const [cachePerformance, setCachePerformance] = useState<CachePerformance[]>([]);
  const [loadBalancers, setLoadBalancers] = useState<LoadBalancer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMetricType, setSelectedMetricType] = useState<string>('all');
  const [showOptimizations, setShowOptimizations] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Mock data
  const performanceMetricsData: PerformanceMetric[] = [
    {
      id: '1',
      name: 'Average Query Response Time',
      category: 'query',
      currentValue: 45,
      previousValue: 52,
      change: -7,
      changePercent: -13.5,
      unit: 'ms',
      threshold: 100,
      status: 'optimal',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    },
    {
      id: '2',
      name: 'Cache Hit Rate',
      category: 'cache',
      currentValue: 87.5,
      previousValue: 82.3,
      change: 5.2,
      changePercent: 6.3,
      unit: '%',
      threshold: 80,
      status: 'optimal',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    },
    {
      id: '3',
      name: 'Database Connection Pool',
      category: 'system',
      currentValue: 65,
      previousValue: 70,
      change: -5,
      changePercent: -7.1,
      unit: '%',
      threshold: 85,
      status: 'optimal',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    },
    {
      id: '4',
      name: 'Memory Usage',
      category: 'system',
      currentValue: 78,
      previousValue: 75,
      change: 3,
      changePercent: 4.0,
      unit: '%',
      threshold: 90,
      status: 'warning',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    },
    {
      id: '5',
      name: 'Network Latency',
      category: 'network',
      currentValue: 12,
      previousValue: 15,
      change: -3,
      changePercent: -20.0,
      unit: 'ms',
      threshold: 25,
      status: 'optimal',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    }
  ];

  const queryPerformanceData: QueryPerformance[] = [
    {
      id: '1',
      query: 'SELECT * FROM analytics_data WHERE date >= ? AND category = ?',
      category: 'Analytics Dashboard',
      executionTime: 45,
      previousTime: 120,
      improvement: 62.5,
      frequency: 1250,
      lastExecuted: '2024-01-20T10:30:00Z',
      status: 'optimized',
      recommendations: ['Index added on date column', 'Query optimized with proper joins']
    },
    {
      id: '2',
      query: 'SELECT COUNT(*) FROM orders WHERE status = ? AND created_at >= ?',
      category: 'Order Processing',
      executionTime: 85,
      previousTime: 95,
      improvement: 10.5,
      frequency: 850,
      lastExecuted: '2024-01-20T10:30:00Z',
      status: 'needs_optimization',
      recommendations: ['Add composite index on status and created_at', 'Consider partitioning by date']
    },
    {
      id: '3',
      query: 'SELECT * FROM products WHERE vendor_id = ? AND price BETWEEN ? AND ?',
      category: 'Product Search',
      executionTime: 150,
      previousTime: 180,
      improvement: 16.7,
      frequency: 650,
      lastExecuted: '2024-01-20T10:30:00Z',
      status: 'needs_optimization',
      recommendations: ['Add index on vendor_id and price', 'Consider caching frequently accessed products']
    }
  ];

  const cachePerformanceData: CachePerformance[] = [
    {
      id: '1',
      name: 'Redis Analytics Cache',
      type: 'redis',
      hitRate: 87.5,
      missRate: 12.5,
      size: 2048,
      maxSize: 4096,
      evictions: 15,
      lastOptimized: '2024-01-20T10:30:00Z',
      status: 'optimal'
    },
    {
      id: '2',
      name: 'Memory Query Cache',
      type: 'memory',
      hitRate: 92.3,
      missRate: 7.7,
      size: 1024,
      maxSize: 2048,
      evictions: 8,
      lastOptimized: '2024-01-20T10:30:00Z',
      status: 'optimal'
    },
    {
      id: '3',
      name: 'Database Query Cache',
      type: 'database',
      hitRate: 65.8,
      missRate: 34.2,
      size: 512,
      maxSize: 1024,
      evictions: 45,
      lastOptimized: '2024-01-20T10:30:00Z',
      status: 'needs_optimization'
    }
  ];

  const loadBalancersData: LoadBalancer[] = [
    {
      id: '1',
      name: 'Analytics API Load Balancer',
      status: 'healthy',
      activeConnections: 1250,
      totalRequests: 45000,
      responseTime: 45,
      errorRate: 0.02,
      lastCheck: '2024-01-20T10:30:00Z',
      instances: [
        { id: '1', name: 'Instance-1', status: 'active', health: 98, load: 65, responseTime: 42 },
        { id: '2', name: 'Instance-2', status: 'active', health: 97, load: 68, responseTime: 48 },
        { id: '3', name: 'Instance-3', status: 'active', health: 99, load: 62, responseTime: 45 }
      ]
    }
  ];

  const performanceTrendData = {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    datasets: [{
      label: 'Query Response Time (ms)',
      data: [52, 48, 45, 42, 45, 45],
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const cachePerformanceChartData = {
    labels: ['Redis Analytics', 'Memory Query', 'Database Query'],
    datasets: [{
      label: 'Hit Rate %',
      data: [87.5, 92.3, 65.8],
      backgroundColor: ['#10B981', '#3B82F6', '#F59E0B'],
      borderColor: ['#059669', '#2563EB', '#D97706'],
      borderWidth: 2
    }]
  };

  const loadBalancerData = {
    labels: ['Instance-1', 'Instance-2', 'Instance-3'],
    datasets: [{
      label: 'Load %',
      data: [65, 68, 62],
      backgroundColor: '#8B5CF6',
      borderColor: '#7C3AED',
      borderWidth: 2
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPerformanceMetrics(performanceMetricsData);
      setQueryPerformance(queryPerformanceData);
      setCachePerformance(cachePerformanceData);
      setLoadBalancers(loadBalancersData);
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
      case 'optimal':
      case 'optimized':
      case 'healthy':
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'warning':
      case 'needs_optimization':
        return 'text-yellow-600 bg-yellow-100';
      case 'critical':
      case 'error':
      case 'inactive':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) {
      return <TrendingUpIcon className="w-4 h-4 text-green-500" />;
    } else if (change < 0) {
      return <TrendingDownIcon className="w-4 h-4 text-red-500" />;
    } else {
      return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 MB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredMetrics = performanceMetrics.filter(metric => {
    const matchesCategory = selectedCategory === 'all' || metric.category === selectedCategory;
    const matchesSearch = metric.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredQueries = queryPerformance.filter(query => {
    const matchesCategory = selectedMetricType === 'all' || query.category.toLowerCase().includes(selectedMetricType.toLowerCase());
    const matchesSearch = query.query.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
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
          <h1 className="text-2xl font-bold text-gray-900">Performance Optimization</h1>
          <p className="text-gray-600">Query optimization, caching strategies, and load balancing</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
              autoRefresh ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {autoRefresh ? <ActivityIcon className="w-4 h-4" /> : <X className="w-4 h-4" />}
            <span>{autoRefresh ? 'Auto Refresh On' : 'Auto Refresh Off'}</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <ZapIcon className="w-4 h-4" />
            <span>Run Optimization</span>
          </button>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg Response Time</h3>
            <Gauge className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">45ms</div>
          <p className="text-sm text-gray-600 mt-1">13.5% improvement</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Cache Hit Rate</h3>
            <Cpu className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">87.5%</div>
          <p className="text-sm text-gray-600 mt-1">6.3% improvement</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Active Connections</h3>
            <Database className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">1,250</div>
          <p className="text-sm text-gray-600 mt-1">Load balanced</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Error Rate</h3>
            <AlertTriangle className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-3xl font-bold text-orange-600">0.02%</div>
          <p className="text-sm text-gray-600 mt-1">Very low</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Performance Trends" className="bg-white rounded-lg shadow p-6">
          <LineChart data={performanceTrendData} />
        </ChartContainer>
        <ChartContainer title="Cache Performance" className="bg-white rounded-lg shadow p-6">
          <BarChart data={cachePerformanceChartData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Load Balancer Distribution" className="bg-white rounded-lg shadow p-6">
        <BarChart data={loadBalancerData} />
      </ChartContainer>

      {/* Performance Metrics */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Performance Metrics</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metric
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Change
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Threshold
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMetrics.map(metric => (
                <tr key={metric.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{metric.name}</div>
                      <div className="text-sm text-gray-500">{metric.category}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {metric.currentValue}{metric.unit}
                    </div>
                    <div className="text-xs text-gray-500">
                      Previous: {metric.previousValue}{metric.unit}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getChangeIcon(metric.change)}
                      <span className={`text-sm ${
                        metric.change > 0 ? 'text-green-600' : metric.change < 0 ? 'text-red-600' : 'text-gray-900'
                      }`}>
                        {metric.changePercent > 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(metric.status)}`}>
                      {metric.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{metric.threshold}{metric.unit}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <ZapIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Query Performance */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Query Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Query
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Execution Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Improvement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredQueries.map(query => (
                <tr key={query.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                      {query.query}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatNumber(query.frequency)} executions
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{query.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{query.executionTime}ms</div>
                    <div className="text-xs text-gray-500">
                      Was: {query.previousTime}ms
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-green-600">
                      {query.improvement.toFixed(1)}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(query.status)}`}>
                      {query.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <ZapIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cache Performance */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Cache Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cache
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hit Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Evictions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {cachePerformance.map(cache => (
                <tr key={cache.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{cache.name}</div>
                      <div className="text-sm text-gray-500">{cache.type}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{cache.hitRate}%</div>
                    <div className="text-xs text-gray-500">
                      Miss: {cache.missRate}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatBytes(cache.size)} / {formatBytes(cache.maxSize)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{cache.evictions}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(cache.status)}`}>
                      {cache.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <ZapIcon className="w-4 h-4" />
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

export default PerformanceOptimizationPage; 