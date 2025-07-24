import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package, ShoppingCart, Globe,
  Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus, Calendar, Bell, Brain, Lightbulb,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw, Percent,
  Scissors, Calculator, TrendingDown as TrendingDownIcon2
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface CostItem {
  id: string;
  name: string;
  category: 'product' | 'operational' | 'logistics' | 'marketing' | 'overhead';
  type: string;
  currentCost: number;
  previousCost: number;
  change: number;
  changePercent: number;
  budget: number;
  variance: number;
  status: 'under_budget' | 'on_budget' | 'over_budget';
  priority: 'high' | 'medium' | 'low';
  lastUpdated: string;
  trends: CostTrend[];
}

interface CostTrend {
  id: string;
  costItemId: string;
  period: string;
  cost: number;
  budget: number;
  variance: number;
  date: string;
}

interface OptimizationRecommendation {
  id: string;
  costItemId: string;
  type: 'reduction' | 'elimination' | 'substitution' | 'automation';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  currentCost: number;
  potentialSavings: number;
  implementationCost: number;
  paybackPeriod: number; // in months
  roi: number;
  status: 'pending' | 'implemented' | 'rejected';
  impact: 'immediate' | 'short_term' | 'long_term';
}

const CostOptimizationPage: React.FC = () => {
  const [costItems, setCostItems] = useState<CostItem[]>([]);
  const [costTrends, setCostTrends] = useState<CostTrend[]>([]);
  const [recommendations, setRecommendations] = useState<OptimizationRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'currentCost' | 'changePercent' | 'variance'>('currentCost');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Mock data
  const costItemsData: CostItem[] = [
    {
      id: '1',
      name: 'Product Sourcing Costs',
      category: 'product',
      type: 'Supplier Costs',
      currentCost: 125000,
      previousCost: 120000,
      change: 5000,
      changePercent: 4.2,
      budget: 115000,
      variance: 10000,
      status: 'over_budget',
      priority: 'high',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    },
    {
      id: '2',
      name: 'Warehouse Operations',
      category: 'operational',
      type: 'Labor & Equipment',
      currentCost: 85000,
      previousCost: 90000,
      change: -5000,
      changePercent: -5.6,
      budget: 95000,
      variance: -10000,
      status: 'under_budget',
      priority: 'medium',
      lastUpdated: '2024-01-20T09:15:00Z',
      trends: []
    },
    {
      id: '3',
      name: 'Shipping & Logistics',
      category: 'logistics',
      type: 'Carrier Costs',
      currentCost: 65000,
      previousCost: 60000,
      change: 5000,
      changePercent: 8.3,
      budget: 55000,
      variance: 10000,
      status: 'over_budget',
      priority: 'high',
      lastUpdated: '2024-01-20T08:45:00Z',
      trends: []
    },
    {
      id: '4',
      name: 'Digital Marketing',
      category: 'marketing',
      type: 'Ad Spend',
      currentCost: 45000,
      previousCost: 48000,
      change: -3000,
      changePercent: -6.3,
      budget: 50000,
      variance: -5000,
      status: 'under_budget',
      priority: 'low',
      lastUpdated: '2024-01-20T07:30:00Z',
      trends: []
    },
    {
      id: '5',
      name: 'Office Overhead',
      category: 'overhead',
      type: 'Rent & Utilities',
      currentCost: 35000,
      previousCost: 35000,
      change: 0,
      changePercent: 0,
      budget: 35000,
      variance: 0,
      status: 'on_budget',
      priority: 'low',
      lastUpdated: '2024-01-20T06:15:00Z',
      trends: []
    }
  ];

  const costTrendsData: CostTrend[] = [
    { id: '1', costItemId: '1', period: 'Q1 2024', cost: 120000, budget: 115000, variance: 5000, date: '2024-01-01' },
    { id: '2', costItemId: '1', period: 'Q2 2024', cost: 125000, budget: 115000, variance: 10000, date: '2024-04-01' },
    { id: '3', costItemId: '1', period: 'Q3 2024', cost: 130000, budget: 115000, variance: 15000, date: '2024-07-01' },
    { id: '4', costItemId: '1', period: 'Q4 2024', cost: 125000, budget: 115000, variance: 10000, date: '2024-10-01' }
  ];

  const recommendationsData: OptimizationRecommendation[] = [
    {
      id: '1',
      costItemId: '1',
      type: 'reduction',
      priority: 'high',
      title: 'Negotiate Better Supplier Terms',
      description: 'Renewal coming up - opportunity to reduce supplier costs by 8-12%',
      currentCost: 125000,
      potentialSavings: 15000,
      implementationCost: 2000,
      paybackPeriod: 1.6,
      roi: 650,
      status: 'pending',
      impact: 'short_term'
    },
    {
      id: '2',
      costItemId: '3',
      type: 'substitution',
      priority: 'high',
      title: 'Switch to Regional Carriers',
      description: 'Replace national carriers with regional options for 15% cost reduction',
      currentCost: 65000,
      potentialSavings: 9750,
      implementationCost: 5000,
      paybackPeriod: 6.2,
      roi: 95,
      status: 'pending',
      impact: 'short_term'
    },
    {
      id: '3',
      costItemId: '2',
      type: 'automation',
      priority: 'medium',
      title: 'Implement Warehouse Automation',
      description: 'Automate picking and packing processes to reduce labor costs',
      currentCost: 85000,
      potentialSavings: 20000,
      implementationCost: 100000,
      paybackPeriod: 60,
      roi: 20,
      status: 'pending',
      impact: 'long_term'
    }
  ];

  const costDistributionData = {
    labels: ['Product', 'Operational', 'Logistics', 'Marketing', 'Overhead'],
    datasets: [{
      data: [125000, 85000, 65000, 45000, 35000],
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'],
      borderWidth: 0
    }]
  };

  const costTrendData = {
    labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'],
    datasets: [{
      label: 'Product Sourcing Costs',
      data: [120000, 125000, 130000, 125000],
      borderColor: '#EF4444',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      fill: true,
      tension: 0.4
    }, {
      label: 'Budget',
      data: [115000, 115000, 115000, 115000],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: false,
      borderDash: [5, 5]
    }]
  };

  const savingsPotentialData = {
    labels: ['Supplier Negotiation', 'Carrier Switch', 'Warehouse Automation', 'Marketing Optimization', 'Process Improvement'],
    datasets: [{
      label: 'Potential Savings ($K)',
      data: [15, 9.75, 20, 5, 8],
      backgroundColor: '#10B981',
      borderColor: '#059669',
      borderWidth: 2
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCostItems(costItemsData);
      setCostTrends(costTrendsData);
      setRecommendations(recommendationsData);
      setLoading(false);
    };

    loadData();
  }, []);

  const getChangeIcon = (change: number) => {
    if (change > 0) {
      return <TrendingUpIcon className="w-4 h-4 text-red-500" />;
    } else if (change < 0) {
      return <TrendingDownIcon className="w-4 h-4 text-green-500" />;
    } else {
      return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'under_budget':
        return 'text-green-600 bg-green-100';
      case 'on_budget':
        return 'text-blue-600 bg-blue-100';
      case 'over_budget':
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

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'immediate':
        return 'text-red-600 bg-red-100';
      case 'short_term':
        return 'text-yellow-600 bg-yellow-100';
      case 'long_term':
        return 'text-blue-600 bg-blue-100';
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
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const filteredItems = costItems
    .filter(item => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
      const matchesPriority = selectedPriority === 'all' || item.priority === selectedPriority;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.type.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesStatus && matchesPriority && matchesSearch;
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
          <h1 className="text-2xl font-bold text-gray-900">Cost Optimization</h1>
          <p className="text-gray-600">Automated cost analysis and optimization recommendations</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Calculator className="w-4 h-4" />
            <span>Run Analysis</span>
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Optimization Recommendations */}
      {showRecommendations && recommendations.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Scissors className="w-5 h-5 text-blue-500" />
              <span>Optimization Recommendations</span>
            </h2>
            <button
              onClick={() => setShowRecommendations(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {recommendations.map(recommendation => (
              <div
                key={recommendation.id}
                className={`p-4 rounded-lg border-l-4 ${
                  recommendation.priority === 'high' ? 'border-red-500 bg-red-50' :
                  recommendation.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-green-500 bg-green-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-sm font-medium text-gray-900">{recommendation.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(recommendation.priority)}`}>
                        {recommendation.priority}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getImpactColor(recommendation.impact)}`}>
                        {recommendation.impact}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{recommendation.description}</p>
                    <div className="flex space-x-4 text-xs text-gray-500">
                      <span>Savings: {formatCurrency(recommendation.potentialSavings)}</span>
                      <span>Cost: {formatCurrency(recommendation.implementationCost)}</span>
                      <span>ROI: {recommendation.roi}%</span>
                      <span>Payback: {recommendation.paybackPeriod} months</span>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="product">Product</option>
              <option value="operational">Operational</option>
              <option value="logistics">Logistics</option>
              <option value="marketing">Marketing</option>
              <option value="overhead">Overhead</option>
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
              <option value="under_budget">Under Budget</option>
              <option value="on_budget">On Budget</option>
              <option value="over_budget">Over Budget</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="currentCost">Current Cost</option>
              <option value="changePercent">Change %</option>
              <option value="variance">Variance</option>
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
                <TrendingDownIcon2 className="w-4 h-4" />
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
                placeholder="Search costs..."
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
            <h3 className="text-lg font-semibold text-gray-900">Total Costs</h3>
            <DollarSign className="w-5 h-5 text-red-500" />
          </div>
          <div className="text-3xl font-bold text-red-600">
            {formatCurrency(costItems.reduce((acc, item) => acc + item.currentCost, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Current period</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Budget</h3>
            <Target className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {formatCurrency(costItems.reduce((acc, item) => acc + item.budget, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Budget allocation</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Variance</h3>
            <TrendingDownIcon className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {formatCurrency(costItems.reduce((acc, item) => acc + item.variance, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Budget variance</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Potential Savings</h3>
            <Scissors className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {formatCurrency(recommendations.reduce((acc, rec) => acc + rec.potentialSavings, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">From recommendations</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Cost Distribution by Category" className="bg-white rounded-lg shadow p-6">
          <DoughnutChart data={costDistributionData} />
        </ChartContainer>
        <ChartContainer title="Savings Potential" className="bg-white rounded-lg shadow p-6">
          <BarChart data={savingsPotentialData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Cost Trend Analysis" className="bg-white rounded-lg shadow p-6">
        <LineChart data={costTrendData} />
      </ChartContainer>

      {/* Cost Items List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Cost Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cost Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Variance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Change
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
                      <div className="text-xs text-gray-400">
                        Priority: {item.priority}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(item.currentCost)}
                    </div>
                    <div className="text-xs text-gray-500">
                      Previous: {formatCurrency(item.previousCost)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(item.budget)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${
                      item.variance > 0 ? 'text-red-600' : item.variance < 0 ? 'text-green-600' : 'text-gray-900'
                    }`}>
                      {formatCurrency(item.variance)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getChangeIcon(item.change)}
                      <span className={`text-sm ${
                        item.change > 0 ? 'text-red-600' : item.change < 0 ? 'text-green-600' : 'text-gray-900'
                      }`}>
                        {formatPercentage(item.changePercent)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <Scissors className="w-4 h-4" />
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

export default CostOptimizationPage; 