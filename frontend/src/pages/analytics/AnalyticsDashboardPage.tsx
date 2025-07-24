import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Activity, 
  Clock, 
  RefreshCw, 
  Download, 
  Share2, 
  Settings,
  Eye,
  EyeOff,
  Calendar,
  Filter,
  Search,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  DollarSign,
  Package,
  Users,
  ShoppingCart,
  Globe,
  Database,
  Server,
  Wifi,
  WifiOff,
  Zap,
  Target,
  Award,
  TrendingDown,
  Minus,
  Plus,
  Maximize2,
  Minimize2
} from 'lucide-react';
import KPICard from '../../components/analytics/KPICard';
import SystemStatusCard from '../../components/analytics/SystemStatusCard';
import RealTimeMetricsCard from '../../components/analytics/RealTimeMetricsCard';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface KPIMetric {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  status: 'success' | 'warning' | 'error' | 'info';
  icon: string;
  unit: string;
  target?: number;
  lastUpdated: string;
}

interface ChartData {
  id: string;
  title: string;
  type: 'line' | 'bar' | 'area' | 'pie' | 'doughnut';
  data: any[];
  options: any;
  lastUpdated: string;
}

interface SystemStatus {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning' | 'error';
  responseTime: number;
  uptime: number;
  lastCheck: string;
  endpoint: string;
}

interface RealTimeMetric {
  id: string;
  name: string;
  value: number;
  timestamp: string;
  trend: 'increasing' | 'decreasing' | 'stable';
}

const AnalyticsDashboardPage: React.FC = () => {
  const [kpiMetrics, setKpiMetrics] = useState<KPIMetric[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus[]>([]);
  const [realTimeMetrics, setRealTimeMetrics] = useState<RealTimeMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(15);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [filters, setFilters] = useState({
    marketplace: 'all',
    vendor: 'all',
    category: 'all'
  });

  // Chart Data - Updated for Chart.js format
  const revenueTrendData = {
    labels: ['Jan 1', 'Jan 2', 'Jan 3', 'Jan 4', 'Jan 5', 'Jan 6', 'Jan 7', 'Jan 8', 'Jan 9', 'Jan 10', 'Jan 11', 'Jan 12', 'Jan 13', 'Jan 14'],
    datasets: [
      {
        label: 'Revenue',
        data: [8500, 9200, 8800, 9500, 10200, 9800, 10500, 11200, 10800, 11500, 12200, 11800, 12500, 13200],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const marketplaceData = {
    labels: ['Amazon', 'eBay', 'Walmart', 'Direct'],
    datasets: [
      {
        label: 'Orders',
        data: [456, 234, 189, 368],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 1,
      }
    ]
  };

  const categoryData = {
    labels: ['Electronics', 'Office Supplies', 'Home & Garden', 'Automotive', 'Other'],
    datasets: [
      {
        label: 'Sales',
        data: [35, 25, 20, 15, 5],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 2,
      }
    ]
  };

  // Mock data for demonstration
  useEffect(() => {
    const loadMockData = () => {
      // KPI Metrics
      const mockKPIs: KPIMetric[] = [
        {
          id: 'revenue',
          name: 'Total Revenue',
          value: 284750,
          previousValue: 265420,
          change: 19330,
          changePercent: 7.3,
          trend: 'up',
          status: 'success',
          icon: 'DollarSign',
          unit: '$',
          target: 300000,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'orders',
          name: 'Total Orders',
          value: 1247,
          previousValue: 1189,
          change: 58,
          changePercent: 4.9,
          trend: 'up',
          status: 'success',
          icon: 'ShoppingCart',
          unit: '',
          target: 1300,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'products',
          name: 'Active Products',
          value: 8924,
          previousValue: 8756,
          change: 168,
          changePercent: 1.9,
          trend: 'up',
          status: 'success',
          icon: 'Package',
          unit: '',
          target: 9000,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'customers',
          name: 'Active Customers',
          value: 3421,
          previousValue: 3289,
          change: 132,
          changePercent: 4.0,
          trend: 'up',
          status: 'success',
          icon: 'Users',
          unit: '',
          target: 3500,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'conversion',
          name: 'Conversion Rate',
          value: 3.2,
          previousValue: 2.9,
          change: 0.3,
          changePercent: 10.3,
          trend: 'up',
          status: 'success',
          icon: 'Target',
          unit: '%',
          target: 3.5,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'avg_order',
          name: 'Average Order Value',
          value: 228.4,
          previousValue: 223.1,
          change: 5.3,
          changePercent: 2.4,
          trend: 'up',
          status: 'success',
          icon: 'Award',
          unit: '$',
          target: 250,
          lastUpdated: new Date().toISOString()
        }
      ];

      // System Status
      const mockSystemStatus: SystemStatus[] = [
        {
          id: 'amazon_api',
          name: 'Amazon SP-API',
          status: 'online',
          responseTime: 245,
          uptime: 99.8,
          lastCheck: new Date().toISOString(),
          endpoint: 'https://api.amazon.com'
        },
        {
          id: 'ebay_api',
          name: 'eBay Trading API',
          status: 'online',
          responseTime: 189,
          uptime: 99.9,
          lastCheck: new Date().toISOString(),
          endpoint: 'https://api.ebay.com'
        },
        {
          id: 'walmart_api',
          name: 'Walmart Marketplace API',
          status: 'online',
          responseTime: 312,
          uptime: 99.7,
          lastCheck: new Date().toISOString(),
          endpoint: 'https://api.walmart.com'
        },
        {
          id: 'vendor_sync',
          name: 'Vendor Sync Service',
          status: 'online',
          responseTime: 156,
          uptime: 99.9,
          lastCheck: new Date().toISOString(),
          endpoint: 'internal://vendor-sync'
        },
        {
          id: 'order_processing',
          name: 'Order Processing',
          status: 'online',
          responseTime: 89,
          uptime: 99.9,
          lastCheck: new Date().toISOString(),
          endpoint: 'internal://order-processing'
        },
        {
          id: 'inventory_management',
          name: 'Inventory Management',
          status: 'warning',
          responseTime: 567,
          uptime: 98.5,
          lastCheck: new Date().toISOString(),
          endpoint: 'internal://inventory'
        }
      ];

      // Real-time Metrics
      const mockRealTime: RealTimeMetric[] = [
        {
          id: 'active_users',
          name: 'Active Users',
          value: 47,
          timestamp: new Date().toISOString(),
          trend: 'increasing'
        },
        {
          id: 'orders_per_minute',
          name: 'Orders/Minute',
          value: 2.3,
          timestamp: new Date().toISOString(),
          trend: 'stable'
        },
        {
          id: 'revenue_per_hour',
          name: 'Revenue/Hour',
          value: 2847,
          timestamp: new Date().toISOString(),
          trend: 'increasing'
        },
        {
          id: 'api_calls',
          name: 'API Calls/Minute',
          value: 156,
          timestamp: new Date().toISOString(),
          trend: 'decreasing'
        }
      ];

      setKpiMetrics(mockKPIs);
      setSystemStatus(mockSystemStatus);
      setRealTimeMetrics(mockRealTime);
      setLoading(false);
    };

    loadMockData();

    // Auto-refresh setup
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(() => {
        loadMockData();
      }, refreshInterval * 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, refreshInterval]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-gray-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading analytics dashboard...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Real-time performance metrics and insights</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              autoRefresh 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {autoRefresh ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>Auto-refresh {autoRefresh ? 'ON' : 'OFF'}</span>
          </button>
          <button className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={filters.marketplace}
              onChange={(e) => setFilters({...filters, marketplace: e.target.value})}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All Marketplaces</option>
              <option value="amazon">Amazon</option>
              <option value="ebay">eBay</option>
              <option value="walmart">Walmart</option>
              <option value="direct">Direct</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search metrics..."
              className="border rounded-lg px-3 py-2 text-sm w-48"
            />
          </div>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiMetrics.map((metric) => (
          <KPICard 
            key={metric.id} 
            metric={{
              ...metric,
              icon: eval(metric.icon)
            }}
            onCardClick={() => console.log(`Clicked on ${metric.name}`)}
          />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer 
          title="Revenue Trend (Last 30 Days)"
          onRefresh={() => console.log('Refresh revenue data')}
          onExport={() => console.log('Export revenue chart')}
          onSettings={() => console.log('Revenue chart settings')}
        >
          <LineChart 
            data={revenueTrendData}
            currency={true}
            height={240}
          />
        </ChartContainer>

        <ChartContainer 
          title="Marketplace Performance"
          onRefresh={() => console.log('Refresh marketplace data')}
          onExport={() => console.log('Export marketplace chart')}
          onSettings={() => console.log('Marketplace chart settings')}
        >
          <BarChart 
            data={marketplaceData}
            height={240}
          />
        </ChartContainer>
      </div>

      {/* Additional Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ChartContainer 
            title="Product Categories"
            onRefresh={() => console.log('Refresh category data')}
            onExport={() => console.log('Export category chart')}
            onSettings={() => console.log('Category chart settings')}
          >
            <DoughnutChart 
              data={categoryData}
              height={240}
            />
          </ChartContainer>
        </div>
      </div>

      {/* System Status and Real-time Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SystemStatusCard 
          systems={systemStatus}
          title="System Status"
          showDetails={true}
        />
        <RealTimeMetricsCard 
          metrics={realTimeMetrics}
          title="Real-time Metrics"
          refreshInterval={refreshInterval}
          showTrends={true}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <Settings className="w-6 h-6 text-blue-600 mb-2" />
            <span className="text-sm font-medium">Configure Alerts</span>
          </button>
          <button className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <Share2 className="w-6 h-6 text-green-600 mb-2" />
            <span className="text-sm font-medium">Share Dashboard</span>
          </button>
          <button className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-6 h-6 text-purple-600 mb-2" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
          <button className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <Eye className="w-6 h-6 text-orange-600 mb-2" />
            <span className="text-sm font-medium">View Details</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage; 