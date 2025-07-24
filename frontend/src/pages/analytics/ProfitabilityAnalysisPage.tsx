import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package, ShoppingCart, Globe,
  Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus, Calendar, Bell, Brain, Lightbulb,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw, Percent
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface ProfitabilityItem {
  id: string;
  name: string;
  type: 'product' | 'vendor' | 'category';
  category: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  marginTrend: 'up' | 'down' | 'stable';
  volume: number;
  avgPrice: number;
  avgCost: number;
  roi: number;
  status: 'profitable' | 'breakeven' | 'unprofitable';
  lastUpdated: string;
  recommendations: string[];
}

interface MarginAnalysis {
  id: string;
  itemId: string;
  period: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  volume: number;
  date: string;
}

interface OptimizationSuggestion {
  id: string;
  itemId: string;
  type: 'pricing' | 'volume' | 'cost' | 'mix';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  potentialImpact: number;
  implementationCost: number;
  roi: number;
  status: 'pending' | 'implemented' | 'rejected';
}

const ProfitabilityAnalysisPage: React.FC = () => {
  const [profitabilityItems, setProfitabilityItems] = useState<ProfitabilityItem[]>([]);
  const [marginAnalysis, setMarginAnalysis] = useState<MarginAnalysis[]>([]);
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'margin' | 'profit' | 'roi'>('margin');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Mock data
  const profitabilityData: ProfitabilityItem[] = [
    {
      id: '1',
      name: 'Smart Home Security Kit',
      type: 'product',
      category: 'Electronics',
      revenue: 125000,
      cost: 87500,
      profit: 37500,
      margin: 30.0,
      marginTrend: 'up',
      volume: 250,
      avgPrice: 500,
      avgCost: 350,
      roi: 42.9,
      status: 'profitable',
      lastUpdated: '2024-01-20T10:30:00Z',
      recommendations: ['Increase price by 5%', 'Optimize supplier costs', 'Expand marketing']
    },
    {
      id: '2',
      name: 'Premium Electronics Vendor',
      type: 'vendor',
      category: 'Electronics',
      revenue: 450000,
      cost: 315000,
      profit: 135000,
      margin: 30.0,
      marginTrend: 'stable',
      volume: 900,
      avgPrice: 500,
      avgCost: 350,
      roi: 42.9,
      status: 'profitable',
      lastUpdated: '2024-01-20T09:15:00Z',
      recommendations: ['Negotiate better terms', 'Increase order volume', 'Diversify product mix']
    },
    {
      id: '3',
      name: 'Home & Garden Category',
      type: 'category',
      category: 'Home & Garden',
      revenue: 280000,
      cost: 224000,
      profit: 56000,
      margin: 20.0,
      marginTrend: 'down',
      volume: 560,
      avgPrice: 500,
      avgCost: 400,
      roi: 25.0,
      status: 'profitable',
      lastUpdated: '2024-01-20T08:45:00Z',
      recommendations: ['Review pricing strategy', 'Reduce operational costs', 'Improve efficiency']
    },
    {
      id: '4',
      name: 'Budget Smartphone',
      type: 'product',
      category: 'Electronics',
      revenue: 75000,
      cost: 67500,
      profit: 7500,
      margin: 10.0,
      marginTrend: 'down',
      volume: 150,
      avgPrice: 500,
      avgCost: 450,
      roi: 11.1,
      status: 'breakeven',
      lastUpdated: '2024-01-20T07:30:00Z',
      recommendations: ['Discontinue product', 'Find cheaper supplier', 'Increase volume']
    }
  ];

  const marginAnalysisData: MarginAnalysis[] = [
    { id: '1', itemId: '1', period: 'Q1 2024', revenue: 125000, cost: 87500, profit: 37500, margin: 30.0, volume: 250, date: '2024-01-01' },
    { id: '2', itemId: '1', period: 'Q2 2024', revenue: 135000, cost: 90000, profit: 45000, margin: 33.3, volume: 270, date: '2024-04-01' },
    { id: '3', itemId: '1', period: 'Q3 2024', revenue: 145000, cost: 95000, profit: 50000, margin: 34.5, volume: 290, date: '2024-07-01' },
    { id: '4', itemId: '1', period: 'Q4 2024', revenue: 155000, cost: 100000, profit: 55000, margin: 35.5, volume: 310, date: '2024-10-01' }
  ];

  const suggestionsData: OptimizationSuggestion[] = [
    {
      id: '1',
      itemId: '1',
      type: 'pricing',
      priority: 'high',
      title: 'Increase Smart Home Security Kit Price',
      description: 'Market analysis shows room for 5% price increase without volume impact',
      potentialImpact: 6250,
      implementationCost: 500,
      roi: 1150,
      status: 'pending'
    },
    {
      id: '2',
      itemId: '2',
      type: 'cost',
      priority: 'medium',
      title: 'Negotiate Better Vendor Terms',
      description: 'Renewal coming up - opportunity to improve payment terms and pricing',
      potentialImpact: 15000,
      implementationCost: 2000,
      roi: 650,
      status: 'pending'
    },
    {
      id: '3',
      itemId: '4',
      type: 'mix',
      priority: 'high',
      title: 'Discontinue Budget Smartphone',
      description: 'Low margin product consuming resources - recommend discontinuation',
      potentialImpact: 5000,
      implementationCost: 1000,
      roi: 400,
      status: 'pending'
    }
  ];

  const marginDistributionData = {
    labels: ['High Margin (>30%)', 'Medium Margin (15-30%)', 'Low Margin (5-15%)', 'Unprofitable (<5%)'],
    datasets: [{
      data: [2, 3, 1, 1],
      backgroundColor: ['#10B981', '#34D399', '#F59E0B', '#EF4444'],
      borderWidth: 0
    }]
  };

  const categoryProfitabilityData = {
    labels: ['Electronics', 'Home & Garden', 'Sports', 'Books', 'Toys'],
    datasets: [{
      label: 'Average Margin %',
      data: [25, 20, 18, 22, 15],
      backgroundColor: '#3B82F6',
      borderColor: '#2563EB',
      borderWidth: 2
    }]
  };

  const marginTrendData = {
    labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'],
    datasets: [{
      label: 'Smart Home Security Kit',
      data: [30.0, 33.3, 34.5, 35.5],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProfitabilityItems(profitabilityData);
      setMarginAnalysis(marginAnalysisData);
      setSuggestions(suggestionsData);
      setLoading(false);
    };

    loadData();
  }, []);

  const getMarginTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingDownIcon className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'profitable':
        return 'text-green-600 bg-green-100';
      case 'breakeven':
        return 'text-yellow-600 bg-yellow-100';
      case 'unprofitable':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const filteredItems = profitabilityItems
    .filter(item => {
      const matchesType = selectedType === 'all' || item.type === selectedType;
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesCategory && matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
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
          <h1 className="text-2xl font-bold text-gray-900">Profitability Analysis</h1>
          <p className="text-gray-600">Product, vendor, and category profitability tracking</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Optimization Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <span>Optimization Suggestions</span>
            </h2>
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {suggestions.map(suggestion => (
              <div
                key={suggestion.id}
                className={`p-4 rounded-lg border-l-4 ${
                  suggestion.priority === 'high' ? 'border-red-500 bg-red-50' :
                  suggestion.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-green-500 bg-green-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-sm font-medium text-gray-900">{suggestion.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(suggestion.priority)}`}>
                        {suggestion.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                    <div className="flex space-x-4 text-xs text-gray-500">
                      <span>Impact: {formatCurrency(suggestion.potentialImpact)}</span>
                      <span>Cost: {formatCurrency(suggestion.implementationCost)}</span>
                      <span>ROI: {suggestion.roi}%</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button className="text-green-600 hover:text-green-900">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button className="text-red-600 hover:text-red-900">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Types</option>
              <option value="product">Product</option>
              <option value="vendor">Vendor</option>
              <option value="category">Category</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Home & Garden">Home & Garden</option>
              <option value="Sports">Sports</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="profitable">Profitable</option>
              <option value="breakeven">Breakeven</option>
              <option value="unprofitable">Unprofitable</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="margin">Margin</option>
              <option value="profit">Profit</option>
              <option value="roi">ROI</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
            <div className="flex">
              <button
                onClick={() => setSortOrder('desc')}
                className={`flex-1 px-3 py-2 border border-r-0 rounded-l-lg ${
                  sortOrder === 'desc' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                }`}
              >
                <TrendingDownIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSortOrder('asc')}
                className={`flex-1 px-3 py-2 border rounded-r-lg ${
                  sortOrder === 'asc' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                }`}
              >
                <TrendingUpIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Revenue</h3>
            <DollarSign className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {formatCurrency(profitabilityItems.reduce((acc, item) => acc + item.revenue, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Across all items</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Profit</h3>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {formatCurrency(profitabilityItems.reduce((acc, item) => acc + item.profit, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Net profit</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg. Margin</h3>
            <Percent className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {formatPercentage(profitabilityItems.reduce((acc, item) => acc + item.margin, 0) / profitabilityItems.length)}
          </div>
          <p className="text-sm text-gray-600 mt-1">Average margin</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Profitable Items</h3>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {profitabilityItems.filter(item => item.status === 'profitable').length}
          </div>
          <p className="text-sm text-gray-600 mt-1">Out of {profitabilityItems.length} total</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Margin Distribution" className="bg-white rounded-lg shadow p-6">
          <DoughnutChart data={marginDistributionData} />
        </ChartContainer>
        <ChartContainer title="Category Profitability" className="bg-white rounded-lg shadow p-6">
          <BarChart data={categoryProfitabilityData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Margin Trend Analysis" className="bg-white rounded-lg shadow p-6">
        <LineChart data={marginTrendData} />
      </ChartContainer>

      {/* Profitability Items List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Profitability Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Profit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Margin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ROI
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
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-500">{item.category} • {item.type}</div>
                      <div className="text-xs text-gray-400">Volume: {item.volume}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(item.revenue)}
                    </div>
                    <div className="text-xs text-gray-500">
                      Avg: {formatCurrency(item.avgPrice)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(item.profit)}
                    </div>
                    <div className="text-xs text-gray-500">
                      Cost: {formatCurrency(item.cost)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${Math.min(item.margin, 100)}%` }}
                        ></div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {getMarginTrendIcon(item.marginTrend)}
                        <span className="text-sm text-gray-900">{formatPercentage(item.margin)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{formatPercentage(item.roi)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <BarChart className="w-4 h-4" />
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

export default ProfitabilityAnalysisPage; 