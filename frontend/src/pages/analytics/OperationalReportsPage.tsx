import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter, 
  Search, 
  Settings,
  RefreshCw,
  Eye,
  EyeOff,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  Activity
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';

interface OperationalReport {
  id: string;
  name: string;
  category: 'sales' | 'inventory' | 'fulfillment' | 'customer-service' | 'finance' | 'operations';
  status: 'scheduled' | 'generated' | 'failed' | 'pending';
  lastGenerated: string;
  nextScheduled: string;
  format: 'pdf' | 'excel' | 'csv';
  size: string;
  recipients: string[];
  description: string;
}

interface ReportMetric {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
  category: string;
}

const OperationalReportsPage: React.FC = () => {
  const [reports, setReports] = useState<OperationalReport[]>([]);
  const [metrics, setMetrics] = useState<ReportMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [showScheduled, setShowScheduled] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Operational Reports Data
  const reportsData: OperationalReport[] = [
    {
      id: 'sales_performance',
      name: 'Sales Performance Report',
      category: 'sales',
      status: 'generated',
      lastGenerated: '2025-01-14T10:30:00Z',
      nextScheduled: '2025-01-15T06:00:00Z',
      format: 'pdf',
      size: '2.4 MB',
      recipients: ['sales@company.com', 'management@company.com'],
      description: 'Daily sales performance metrics and trends'
    },
    {
      id: 'inventory_status',
      name: 'Inventory Status Report',
      category: 'inventory',
      status: 'scheduled',
      lastGenerated: '2025-01-13T18:00:00Z',
      nextScheduled: '2025-01-14T18:00:00Z',
      format: 'excel',
      size: '1.8 MB',
      recipients: ['inventory@company.com', 'warehouse@company.com'],
      description: 'Current inventory levels and stock movements'
    },
    {
      id: 'fulfillment_metrics',
      name: 'Fulfillment Metrics Report',
      category: 'fulfillment',
      status: 'generated',
      lastGenerated: '2025-01-14T09:15:00Z',
      nextScheduled: '2025-01-15T09:15:00Z',
      format: 'pdf',
      size: '3.1 MB',
      recipients: ['fulfillment@company.com', 'operations@company.com'],
      description: 'Order fulfillment performance and efficiency metrics'
    },
    {
      id: 'customer_satisfaction',
      name: 'Customer Satisfaction Report',
      category: 'customer-service',
      status: 'pending',
      lastGenerated: '2025-01-12T16:45:00Z',
      nextScheduled: '2025-01-14T16:45:00Z',
      format: 'csv',
      size: '0.9 MB',
      recipients: ['support@company.com', 'management@company.com'],
      description: 'Customer satisfaction scores and feedback analysis'
    },
    {
      id: 'financial_summary',
      name: 'Financial Summary Report',
      category: 'finance',
      status: 'generated',
      lastGenerated: '2025-01-14T08:00:00Z',
      nextScheduled: '2025-01-15T08:00:00Z',
      format: 'pdf',
      size: '4.2 MB',
      recipients: ['finance@company.com', 'executives@company.com'],
      description: 'Daily financial performance and cash flow summary'
    },
    {
      id: 'operational_efficiency',
      name: 'Operational Efficiency Report',
      category: 'operations',
      status: 'failed',
      lastGenerated: '2025-01-13T12:00:00Z',
      nextScheduled: '2025-01-14T12:00:00Z',
      format: 'excel',
      size: '2.7 MB',
      recipients: ['operations@company.com', 'management@company.com'],
      description: 'Overall operational efficiency and productivity metrics'
    }
  ];

  // Report Metrics Data
  const metricsData: ReportMetric[] = [
    {
      id: 'order_fulfillment_rate',
      name: 'Order Fulfillment Rate',
      value: 98.5,
      previousValue: 97.2,
      change: 1.3,
      changePercent: 1.3,
      trend: 'up',
      status: 'good',
      category: 'fulfillment'
    },
    {
      id: 'average_order_value',
      name: 'Average Order Value',
      value: 245.80,
      previousValue: 238.50,
      change: 7.30,
      changePercent: 3.1,
      trend: 'up',
      status: 'good',
      category: 'sales'
    },
    {
      id: 'inventory_turnover',
      name: 'Inventory Turnover',
      value: 8.2,
      previousValue: 7.8,
      change: 0.4,
      changePercent: 5.1,
      trend: 'up',
      status: 'good',
      category: 'inventory'
    },
    {
      id: 'customer_satisfaction',
      name: 'Customer Satisfaction',
      value: 4.6,
      previousValue: 4.4,
      change: 0.2,
      changePercent: 4.5,
      trend: 'up',
      status: 'good',
      category: 'customer-service'
    },
    {
      id: 'processing_time',
      name: 'Order Processing Time',
      value: 2.3,
      previousValue: 2.8,
      change: -0.5,
      changePercent: -17.9,
      trend: 'down',
      status: 'good',
      category: 'operations'
    },
    {
      id: 'return_rate',
      name: 'Return Rate',
      value: 3.2,
      previousValue: 3.8,
      change: -0.6,
      changePercent: -15.8,
      trend: 'down',
      status: 'good',
      category: 'operations'
    }
  ];

  // Chart Data
  const fulfillmentTrendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Fulfillment Rate',
        data: [97.2, 98.1, 98.5, 98.3, 98.7, 98.9, 98.5],
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const orderVolumeData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Orders',
        data: [1250, 1380, 1420, 1350, 1480, 1320, 1180],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      }
    ]
  };

  const categoryPerformanceData = {
    labels: ['Sales', 'Inventory', 'Fulfillment', 'Customer Service', 'Finance', 'Operations'],
    datasets: [
      {
        label: 'Performance Score',
        data: [92, 88, 95, 89, 91, 87],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(156, 163, 175, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
          'rgb(139, 92, 246)',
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
        setReports(reportsData);
        setMetrics(metricsData);
        setLoading(false);
      }, 1000);
    };

    loadData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'generated': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'generated': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'scheduled': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'pending': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'failed': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sales': return <DollarSign className="w-4 h-4" />;
      case 'inventory': return <Package className="w-4 h-4" />;
      case 'fulfillment': return <ShoppingCart className="w-4 h-4" />;
      case 'customer-service': return <Users className="w-4 h-4" />;
      case 'finance': return <DollarSign className="w-4 h-4" />;
      case 'operations': return <Activity className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesCategory = selectedCategory === 'all' || report.category === selectedCategory;
    const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = showScheduled || report.status !== 'scheduled';
    return matchesCategory && matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading operational reports...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Operational Reports</h1>
          <p className="text-gray-600">Detailed performance reports by function and department</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <FileText className="w-4 h-4" />
            <span>Generate Report</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="sales">Sales</option>
            <option value="inventory">Inventory</option>
            <option value="fulfillment">Fulfillment</option>
            <option value="customer-service">Customer Service</option>
            <option value="finance">Finance</option>
            <option value="operations">Operations</option>
          </select>
          
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
          
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showScheduled}
              onChange={(e) => setShowScheduled(e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-600">Show Scheduled</span>
          </label>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric) => (
          <div key={metric.id} className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">{metric.name}</h3>
              {getTrendIcon(metric.trend)}
            </div>
            
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {metric.value}{metric.name.includes('Rate') || metric.name.includes('Satisfaction') ? '%' : ''}
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`text-sm font-medium ${
                  metric.changePercent > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.changePercent > 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%
                </span>
                <span className="text-sm text-gray-500">vs previous period</span>
              </div>
              
              <div className="text-xs text-gray-400 capitalize">
                {metric.category}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Report Library</h2>
          <p className="text-gray-600">Generated and scheduled operational reports</p>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredReports.map((report) => (
            <div key={report.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    {getCategoryIcon(report.category)}
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-900">{report.name}</h3>
                    <p className="text-sm text-gray-600">{report.description}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-xs text-gray-500">
                        Last: {new Date(report.lastGenerated).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-gray-500">
                        Next: {new Date(report.nextScheduled).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-gray-500">
                        {report.recipients.length} recipients
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(report.status)}
                    <span className={`text-sm px-2 py-1 rounded-full ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer 
          title="Fulfillment Rate Trend"
          onRefresh={() => console.log('Refresh fulfillment data')}
          onExport={() => console.log('Export fulfillment chart')}
          onSettings={() => console.log('Fulfillment chart settings')}
        >
          <LineChart 
            data={fulfillmentTrendData}
            percentage={true}
            height={300}
          />
        </ChartContainer>

        <ChartContainer 
          title="Daily Order Volume"
          onRefresh={() => console.log('Refresh order data')}
          onExport={() => console.log('Export order chart')}
          onSettings={() => console.log('Order chart settings')}
        >
          <BarChart 
            data={orderVolumeData}
            height={300}
          />
        </ChartContainer>
      </div>

      {/* Category Performance Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ChartContainer 
            title="Category Performance"
            onRefresh={() => console.log('Refresh category data')}
            onExport={() => console.log('Export category chart')}
            onSettings={() => console.log('Category chart settings')}
          >
            <BarChart 
              data={categoryPerformanceData}
              height={300}
              horizontal={true}
            />
          </ChartContainer>
        </div>
      </div>
    </div>
  );
};

export default OperationalReportsPage; 