import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package, ShoppingCart, Globe,
  Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus, Calendar, Bell, Brain, Lightbulb,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw, Percent,
  LineChart as LineChartIcon, Target as TargetIcon, TrendingUp as TrendingUpIcon2
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface RevenueForecast {
  id: string;
  name: string;
  category: 'product' | 'market' | 'vendor' | 'overall';
  period: string;
  actualRevenue: number;
  forecastedRevenue: number;
  variance: number;
  variancePercent: number;
  confidence: number;
  factors: string[];
  status: 'accurate' | 'over_forecast' | 'under_forecast';
  lastUpdated: string;
  trends: ForecastTrend[];
}

interface ForecastTrend {
  id: string;
  forecastId: string;
  period: string;
  actual: number;
  forecast: number;
  variance: number;
  date: string;
}

interface Scenario {
  id: string;
  name: string;
  description: string;
  type: 'optimistic' | 'realistic' | 'pessimistic';
  assumptions: string[];
  projectedRevenue: number;
  growthRate: number;
  confidence: number;
  probability: number;
  impact: 'high' | 'medium' | 'low';
  status: 'active' | 'archived';
}

interface ForecastAccuracy {
  id: string;
  forecastId: string;
  period: string;
  actualRevenue: number;
  forecastedRevenue: number;
  absoluteError: number;
  percentageError: number;
  accuracy: number;
  date: string;
}

const RevenueForecastingPage: React.FC = () => {
  const [forecasts, setForecasts] = useState<RevenueForecast[]>([]);
  const [forecastTrends, setForecastTrends] = useState<ForecastTrend[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [accuracyData, setAccuracyData] = useState<ForecastAccuracy[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('month');
  const [selectedScenario, setSelectedScenario] = useState<string>('realistic');
  const [showScenarios, setShowScenarios] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'forecastedRevenue' | 'variancePercent' | 'confidence'>('forecastedRevenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Mock data
  const forecastsData: RevenueForecast[] = [
    {
      id: '1',
      name: 'Electronics Category Forecast',
      category: 'product',
      period: 'Q1 2025',
      actualRevenue: 450000,
      forecastedRevenue: 425000,
      variance: 25000,
      variancePercent: 5.9,
      confidence: 85,
      factors: ['Market growth', 'Seasonal trends', 'New product launches'],
      status: 'under_forecast',
      lastUpdated: '2024-01-20T10:30:00Z',
      trends: []
    },
    {
      id: '2',
      name: 'Amazon Marketplace Forecast',
      category: 'market',
      period: 'Q1 2025',
      actualRevenue: 280000,
      forecastedRevenue: 275000,
      variance: 5000,
      variancePercent: 1.8,
      confidence: 92,
      factors: ['Platform growth', 'Competition', 'Advertising spend'],
      status: 'accurate',
      lastUpdated: '2024-01-20T09:15:00Z',
      trends: []
    },
    {
      id: '3',
      name: 'Premium Vendor Forecast',
      category: 'vendor',
      period: 'Q1 2025',
      actualRevenue: 180000,
      forecastedRevenue: 200000,
      variance: -20000,
      variancePercent: -10.0,
      confidence: 78,
      factors: ['Supply chain issues', 'Price changes', 'Demand fluctuations'],
      status: 'over_forecast',
      lastUpdated: '2024-01-20T08:45:00Z',
      trends: []
    },
    {
      id: '4',
      name: 'Overall Revenue Forecast',
      category: 'overall',
      period: 'Q1 2025',
      actualRevenue: 910000,
      forecastedRevenue: 900000,
      variance: 10000,
      variancePercent: 1.1,
      confidence: 88,
      factors: ['Market conditions', 'Seasonality', 'Business expansion'],
      status: 'accurate',
      lastUpdated: '2024-01-20T07:30:00Z',
      trends: []
    }
  ];

  const forecastTrendsData: ForecastTrend[] = [
    { id: '1', forecastId: '1', period: 'Q1 2024', actual: 400000, forecast: 380000, variance: 20000, date: '2024-01-01' },
    { id: '2', forecastId: '1', period: 'Q2 2024', actual: 420000, forecast: 400000, variance: 20000, date: '2024-04-01' },
    { id: '3', forecastId: '1', period: 'Q3 2024', actual: 440000, forecast: 420000, variance: 20000, date: '2024-07-01' },
    { id: '4', forecastId: '1', period: 'Q4 2024', actual: 450000, forecast: 425000, variance: 25000, date: '2024-10-01' }
  ];

  const scenariosData: Scenario[] = [
    {
      id: '1',
      name: 'Optimistic Growth Scenario',
      description: 'High market growth with successful product launches',
      type: 'optimistic',
      assumptions: ['15% market growth', 'New product success', 'Expanded partnerships'],
      projectedRevenue: 1200000,
      growthRate: 32.0,
      confidence: 75,
      probability: 25,
      impact: 'high',
      status: 'active'
    },
    {
      id: '2',
      name: 'Realistic Baseline Scenario',
      description: 'Moderate growth with current market conditions',
      type: 'realistic',
      assumptions: ['8% market growth', 'Stable competition', 'Normal seasonality'],
      projectedRevenue: 980000,
      growthRate: 7.7,
      confidence: 88,
      probability: 60,
      impact: 'medium',
      status: 'active'
    },
    {
      id: '3',
      name: 'Conservative Scenario',
      description: 'Economic downturn with reduced consumer spending',
      type: 'pessimistic',
      assumptions: ['2% market growth', 'Increased competition', 'Supply chain issues'],
      projectedRevenue: 850000,
      growthRate: -6.6,
      confidence: 82,
      probability: 15,
      impact: 'high',
      status: 'active'
    }
  ];

  const accuracyDataMock: ForecastAccuracy[] = [
    { id: '1', forecastId: '1', period: 'Q1 2024', actualRevenue: 400000, forecastedRevenue: 380000, absoluteError: 20000, percentageError: 5.0, accuracy: 95.0, date: '2024-01-01' },
    { id: '2', forecastId: '1', period: 'Q2 2024', actualRevenue: 420000, forecastedRevenue: 400000, absoluteError: 20000, percentageError: 4.8, accuracy: 95.2, date: '2024-04-01' },
    { id: '3', forecastId: '1', period: 'Q3 2024', actualRevenue: 440000, forecastedRevenue: 420000, absoluteError: 20000, percentageError: 4.5, accuracy: 95.5, date: '2024-07-01' },
    { id: '4', forecastId: '1', period: 'Q4 2024', actualRevenue: 450000, forecastedRevenue: 425000, absoluteError: 25000, percentageError: 5.6, accuracy: 94.4, date: '2024-10-01' }
  ];

  const forecastAccuracyData = {
    labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'],
    datasets: [{
      label: 'Forecast Accuracy %',
      data: [95.0, 95.2, 95.5, 94.4],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const scenarioComparisonData = {
    labels: ['Optimistic', 'Realistic', 'Conservative'],
    datasets: [{
      label: 'Projected Revenue ($K)',
      data: [1200, 980, 850],
      backgroundColor: ['#10B981', '#3B82F6', '#EF4444'],
      borderColor: ['#059669', '#2563EB', '#DC2626'],
      borderWidth: 2
    }]
  };

  const revenueTrendData = {
    labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024', 'Q1 2025'],
    datasets: [{
      label: 'Actual Revenue',
      data: [400000, 420000, 440000, 450000, 910000],
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4
    }, {
      label: 'Forecasted Revenue',
      data: [380000, 400000, 420000, 425000, 900000],
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      fill: false,
      borderDash: [5, 5]
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setForecasts(forecastsData);
      setForecastTrends(forecastTrendsData);
      setScenarios(scenariosData);
      setAccuracyData(accuracyDataMock);
      setLoading(false);
    };

    loadData();
  }, []);

  const getVarianceIcon = (variance: number) => {
    if (variance > 0) {
      return <TrendingUpIcon className="w-4 h-4 text-green-500" />;
    } else if (variance < 0) {
      return <TrendingDownIcon className="w-4 h-4 text-red-500" />;
    } else {
      return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accurate':
        return 'text-green-600 bg-green-100';
      case 'over_forecast':
        return 'text-red-600 bg-red-100';
      case 'under_forecast':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getScenarioColor = (type: string) => {
    switch (type) {
      case 'optimistic':
        return 'text-green-600 bg-green-100';
      case 'realistic':
        return 'text-blue-600 bg-blue-100';
      case 'pessimistic':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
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
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const filteredForecasts = forecasts
    .filter(forecast => {
      const matchesCategory = selectedCategory === 'all' || forecast.category === selectedCategory;
      const matchesSearch = forecast.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           forecast.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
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
          <h1 className="text-2xl font-bold text-gray-900">Revenue Forecasting</h1>
          <p className="text-gray-600">Predictive revenue modeling and scenario analysis</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Brain className="w-4 h-4" />
            <span>Generate Forecast</span>
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Scenario Analysis */}
      {showScenarios && scenarios.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <TargetIcon className="w-5 h-5 text-blue-500" />
              <span>Scenario Analysis</span>
            </h2>
            <button
              onClick={() => setShowScenarios(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {scenarios.map(scenario => (
              <div
                key={scenario.id}
                className={`p-4 rounded-lg border-l-4 ${
                  scenario.type === 'optimistic' ? 'border-green-500 bg-green-50' :
                  scenario.type === 'realistic' ? 'border-blue-500 bg-blue-50' :
                  'border-red-500 bg-red-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-900">{scenario.name}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getScenarioColor(scenario.type)}`}>
                    {scenario.type}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mb-3">{scenario.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Projected Revenue:</span>
                    <span className="font-medium">{formatCurrency(scenario.projectedRevenue)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Growth Rate:</span>
                    <span className="font-medium">{formatPercentage(scenario.growthRate)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Confidence:</span>
                    <span className="font-medium">{scenario.confidence}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Probability:</span>
                    <span className="font-medium">{scenario.probability}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="product">Product</option>
              <option value="market">Market</option>
              <option value="vendor">Vendor</option>
              <option value="overall">Overall</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="month">Monthly</option>
              <option value="quarter">Quarterly</option>
              <option value="year">Yearly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="forecastedRevenue">Forecasted Revenue</option>
              <option value="variancePercent">Variance %</option>
              <option value="confidence">Confidence</option>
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
                <TrendingUpIcon2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search forecasts..."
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
            <h3 className="text-lg font-semibold text-gray-900">Total Forecasted</h3>
            <TargetIcon className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {formatCurrency(forecasts.reduce((acc, forecast) => acc + forecast.forecastedRevenue, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Forecasted revenue</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Actual</h3>
            <DollarSign className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {formatCurrency(forecasts.reduce((acc, forecast) => acc + forecast.actualRevenue, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Actual revenue</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg. Accuracy</h3>
            <TrendingUpIcon className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {formatPercentage(forecasts.reduce((acc, forecast) => acc + forecast.confidence, 0) / forecasts.length)}
          </div>
          <p className="text-sm text-gray-600 mt-1">Forecast accuracy</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Variance</h3>
            <TrendingDownIcon className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-3xl font-bold text-orange-600">
            {formatCurrency(forecasts.reduce((acc, forecast) => acc + forecast.variance, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Forecast variance</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Forecast Accuracy Trend" className="bg-white rounded-lg shadow p-6">
          <LineChart data={forecastAccuracyData} />
        </ChartContainer>
        <ChartContainer title="Scenario Comparison" className="bg-white rounded-lg shadow p-6">
          <BarChart data={scenarioComparisonData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Revenue Trend vs Forecast" className="bg-white rounded-lg shadow p-6">
        <LineChart data={revenueTrendData} />
      </ChartContainer>

      {/* Forecasts List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Revenue Forecasts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Forecast
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actual Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Forecasted Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Variance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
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
              {filteredForecasts.map(forecast => (
                <tr key={forecast.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{forecast.name}</div>
                      <div className="text-sm text-gray-500">{forecast.category} • {forecast.period}</div>
                      <div className="text-xs text-gray-400">
                        {forecast.factors.slice(0, 2).join(', ')}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(forecast.actualRevenue)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(forecast.forecastedRevenue)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getVarianceIcon(forecast.variance)}
                      <div>
                        <div className={`text-sm font-medium ${
                          forecast.variance > 0 ? 'text-green-600' : forecast.variance < 0 ? 'text-red-600' : 'text-gray-900'
                        }`}>
                          {formatCurrency(forecast.variance)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatPercentage(forecast.variancePercent)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${forecast.confidence}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">{forecast.confidence}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(forecast.status)}`}>
                      {forecast.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <LineChartIcon className="w-4 h-4" />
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

export default RevenueForecastingPage; 