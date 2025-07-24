import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Package, 
  ShoppingCart,
  Target,
  Award,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Filter,
  Download,
  Share2,
  Settings,
  Eye,
  EyeOff,
  RefreshCw,
  Maximize2,
  Minimize2
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface ExecutiveMetric {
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
  category: 'financial' | 'operational' | 'strategic';
}

interface StrategicKPI {
  id: string;
  name: string;
  currentValue: number;
  targetValue: number;
  progress: number;
  status: 'on-track' | 'at-risk' | 'behind' | 'ahead';
  trend: 'improving' | 'declining' | 'stable';
  lastUpdated: string;
}

const ExecutiveDashboardPage: React.FC = () => {
  const [executiveMetrics, setExecutiveMetrics] = useState<ExecutiveMetric[]>([]);
  const [strategicKPIs, setStrategicKPIs] = useState<StrategicKPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedView, setSelectedView] = useState('overview');
  const [showDetails, setShowDetails] = useState(false);

  // Executive Metrics Data
  const executiveMetricsData: ExecutiveMetric[] = [
    {
      id: 'total_revenue',
      name: 'Total Revenue',
      value: 2847500,
      previousValue: 2650000,
      change: 197500,
      changePercent: 7.5,
      trend: 'up',
      status: 'success',
      icon: DollarSign,
      unit: '$',
      target: 3000000,
      lastUpdated: new Date().toISOString(),
      category: 'financial'
    },
    {
      id: 'gross_margin',
      name: 'Gross Margin',
      value: 32.5,
      previousValue: 30.8,
      change: 1.7,
      changePercent: 5.5,
      trend: 'up',
      status: 'success',
      icon: TrendingUp,
      unit: '%',
      target: 35,
      lastUpdated: new Date().toISOString(),
      category: 'financial'
    },
    {
      id: 'customer_count',
      name: 'Active Customers',
      value: 12450,
      previousValue: 11800,
      change: 650,
      changePercent: 5.5,
      trend: 'up',
      status: 'success',
      icon: Users,
      unit: '',
      target: 15000,
      lastUpdated: new Date().toISOString(),
      category: 'operational'
    },
    {
      id: 'order_volume',
      name: 'Order Volume',
      value: 45600,
      previousValue: 43200,
      change: 2400,
      changePercent: 5.6,
      trend: 'up',
      status: 'success',
      icon: ShoppingCart,
      unit: '',
      target: 50000,
      lastUpdated: new Date().toISOString(),
      category: 'operational'
    },
    {
      id: 'inventory_turnover',
      name: 'Inventory Turnover',
      value: 8.2,
      previousValue: 7.8,
      change: 0.4,
      changePercent: 5.1,
      trend: 'up',
      status: 'success',
      icon: Package,
      unit: 'x',
      target: 10,
      lastUpdated: new Date().toISOString(),
      category: 'operational'
    },
    {
      id: 'market_share',
      name: 'Market Share',
      value: 12.5,
      previousValue: 11.8,
      change: 0.7,
      changePercent: 5.9,
      trend: 'up',
      status: 'success',
      icon: Target,
      unit: '%',
      target: 15,
      lastUpdated: new Date().toISOString(),
      category: 'strategic'
    }
  ];

  // Strategic KPIs Data
  const strategicKPIsData: StrategicKPI[] = [
    {
      id: 'revenue_growth',
      name: 'Revenue Growth Target',
      currentValue: 7.5,
      targetValue: 10,
      progress: 75,
      status: 'on-track',
      trend: 'improving',
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'customer_acquisition',
      name: 'Customer Acquisition',
      currentValue: 650,
      targetValue: 800,
      progress: 81,
      status: 'on-track',
      trend: 'improving',
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'operational_efficiency',
      name: 'Operational Efficiency',
      currentValue: 85,
      targetValue: 90,
      progress: 94,
      status: 'ahead',
      trend: 'improving',
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'market_expansion',
      name: 'Market Expansion',
      currentValue: 2,
      targetValue: 3,
      progress: 67,
      status: 'at-risk',
      trend: 'stable',
      lastUpdated: new Date().toISOString()
    }
  ];

  // Chart Data
  const revenueTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Revenue',
        data: [2100000, 2250000, 2350000, 2450000, 2550000, 2650000, 2750000, 2800000, 2850000, 2900000, 2950000, 2847500],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const marginAnalysisData = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Gross Margin',
        data: [28.5, 29.2, 31.1, 32.5],
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 2,
      },
      {
        label: 'Net Margin',
        data: [12.3, 13.1, 14.2, 15.1],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
      }
    ]
  };

  const marketShareData = {
    labels: ['Our Company', 'Competitor A', 'Competitor B', 'Competitor C', 'Others'],
    datasets: [
      {
        label: 'Market Share',
        data: [12.5, 18.2, 15.8, 11.3, 42.2],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(156, 163, 175, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(239, 68, 68)',
          'rgb(245, 158, 11)',
          'rgb(16, 185, 129)',
          'rgb(156, 163, 175)',
        ],
        borderWidth: 2,
      }
    ]
  };

  useEffect(() => {
    const loadData = () => {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        setExecutiveMetrics(executiveMetricsData);
        setStrategicKPIs(strategicKPIsData);
        setLoading(false);
      }, 1000);
    };

    loadData();
  }, []);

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
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getKPIStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'bg-green-100 text-green-800';
      case 'at-risk': return 'bg-yellow-100 text-yellow-800';
      case 'behind': return 'bg-red-100 text-red-800';
      case 'ahead': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading executive dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Executive Dashboard</h1>
          <p className="text-gray-600">Strategic overview and high-level business metrics</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showDetails ? 'Hide Details' : 'Show Details'}</span>
          </button>
        </div>
      </div>

      {/* Executive Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {executiveMetrics.map((metric) => {
          const IconComponent = metric.icon;
          return (
            <div key={metric.id} className="bg-white rounded-lg border p-6 hover:shadow-lg transition-all duration-200">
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
                
                {showDetails && (
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>Last updated: {new Date(metric.lastUpdated).toLocaleTimeString()}</span>
                    <span className="capitalize">{metric.category}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Strategic KPIs Section */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Strategic KPIs</h2>
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-blue-500" />
            <span className="text-sm text-gray-500">Performance vs Targets</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {strategicKPIs.map((kpi) => (
            <div key={kpi.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-900">{kpi.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${getKPIStatusColor(kpi.status)}`}>
                  {kpi.status.replace('-', ' ')}
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900">
                    {kpi.currentValue}{kpi.name.includes('Growth') || kpi.name.includes('Efficiency') ? '%' : ''}
                  </span>
                  <span className="text-sm text-gray-500">
                    Target: {kpi.targetValue}{kpi.name.includes('Growth') || kpi.name.includes('Efficiency') ? '%' : ''}
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      kpi.status === 'ahead' ? 'bg-blue-600' :
                      kpi.status === 'on-track' ? 'bg-green-600' :
                      kpi.status === 'at-risk' ? 'bg-yellow-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${Math.min(kpi.progress, 100)}%` }}
                  ></div>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{kpi.progress}% complete</span>
                  <span className="capitalize">{kpi.trend}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer 
          title="Revenue Trend (Annual)"
          onRefresh={() => console.log('Refresh revenue data')}
          onExport={() => console.log('Export revenue chart')}
          onSettings={() => console.log('Revenue chart settings')}
        >
          <LineChart 
            data={revenueTrendData}
            currency={true}
            height={300}
          />
        </ChartContainer>

        <ChartContainer 
          title="Margin Analysis (Quarterly)"
          onRefresh={() => console.log('Refresh margin data')}
          onExport={() => console.log('Export margin chart')}
          onSettings={() => console.log('Margin chart settings')}
        >
          <BarChart 
            data={marginAnalysisData}
            height={300}
            percentage={true}
          />
        </ChartContainer>
      </div>

      {/* Market Share Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ChartContainer 
            title="Market Share Analysis"
            onRefresh={() => console.log('Refresh market share data')}
            onExport={() => console.log('Export market share chart')}
            onSettings={() => console.log('Market share chart settings')}
          >
            <DoughnutChart 
              data={marketShareData}
              height={300}
              percentage={true}
            />
          </ChartContainer>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboardPage; 