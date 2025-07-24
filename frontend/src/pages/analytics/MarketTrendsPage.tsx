import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package,
  ShoppingCart, Globe, Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus,
  Calendar, Bell, Brain, Lightbulb, TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface MarketTrend {
  id: string;
  name: string;
  category: string;
  direction: 'up' | 'down' | 'stable';
  strength: number;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  description: string;
  firstDetected: string;
  lastUpdated: string;
  dataPoints: number;
  predictionAccuracy: number;
  status: 'active' | 'declining' | 'emerging';
}

interface TrendDataPoint {
  date: string;
  value: number;
  confidence: number;
}

interface TrendPrediction {
  date: string;
  predictedValue: number;
  confidence: number;
  range: [number, number];
}

interface TrendAlert {
  id: string;
  trendId: string;
  type: 'price_change' | 'demand_spike' | 'competitor_activity' | 'market_shift';
  severity: 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  read: boolean;
}

const MarketTrendsPage: React.FC = () => {
  const [trends, setTrends] = useState<MarketTrend[]>([]);
  const [alerts, setAlerts] = useState<TrendAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDirection, setSelectedDirection] = useState<string>('all');
  const [showAlerts, setShowAlerts] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data
  const trendsData: MarketTrend[] = [
    {
      id: '1',
      name: 'Electronics Price Decline',
      category: 'Electronics',
      direction: 'down',
      strength: 85,
      confidence: 92,
      impact: 'high',
      description: 'Steady decline in electronics prices across major categories',
      firstDetected: '2024-01-15',
      lastUpdated: '2024-01-20',
      dataPoints: 1250,
      predictionAccuracy: 94,
      status: 'active'
    },
    {
      id: '2',
      name: 'Home & Garden Demand Surge',
      category: 'Home & Garden',
      direction: 'up',
      strength: 78,
      confidence: 88,
      impact: 'medium',
      description: 'Increasing demand for home improvement products',
      firstDetected: '2024-01-10',
      lastUpdated: '2024-01-20',
      dataPoints: 890,
      predictionAccuracy: 87,
      status: 'active'
    },
    {
      id: '3',
      name: 'Fashion Seasonal Shift',
      category: 'Fashion',
      direction: 'up',
      strength: 65,
      confidence: 75,
      impact: 'medium',
      description: 'Early spring fashion trends emerging',
      firstDetected: '2024-01-18',
      lastUpdated: '2024-01-20',
      dataPoints: 650,
      predictionAccuracy: 82,
      status: 'emerging'
    },
    {
      id: '4',
      name: 'Sports Equipment Stability',
      category: 'Sports',
      direction: 'stable',
      strength: 45,
      confidence: 68,
      impact: 'low',
      description: 'Stable demand for sports equipment',
      firstDetected: '2024-01-12',
      lastUpdated: '2024-01-20',
      dataPoints: 420,
      predictionAccuracy: 76,
      status: 'declining'
    }
  ];

  const alertsData: TrendAlert[] = [
    {
      id: '1',
      trendId: '1',
      type: 'price_change',
      severity: 'high',
      message: 'Electronics prices dropped 15% in the last 24 hours',
      timestamp: '2024-01-20T10:30:00Z',
      read: false
    },
    {
      id: '2',
      trendId: '2',
      type: 'demand_spike',
      severity: 'medium',
      message: 'Home & Garden demand increased 25% this week',
      timestamp: '2024-01-20T09:15:00Z',
      read: true
    },
    {
      id: '3',
      trendId: '3',
      type: 'market_shift',
      severity: 'low',
      message: 'New fashion trend detected in spring collection',
      timestamp: '2024-01-20T08:45:00Z',
      read: false
    }
  ];

  const trendStrengthData = {
    labels: ['Very Strong', 'Strong', 'Moderate', 'Weak', 'Very Weak'],
    datasets: [{
      data: [2, 5, 8, 3, 1],
      backgroundColor: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5'],
      borderWidth: 0
    }]
  };

  const categoryTrendsData = {
    labels: ['Electronics', 'Home & Garden', 'Fashion', 'Sports', 'Books', 'Toys'],
    datasets: [{
      label: 'Trend Strength',
      data: [85, 78, 65, 45, 55, 70],
      backgroundColor: '#3B82F6',
      borderColor: '#2563EB',
      borderWidth: 2
    }]
  };

  const predictionAccuracyData = {
    labels: ['Electronics', 'Home & Garden', 'Fashion', 'Sports'],
    datasets: [{
      label: 'Accuracy %',
      data: [94, 87, 82, 76],
      backgroundColor: '#8B5CF6',
      borderColor: '#7C3AED',
      borderWidth: 2
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setTrends(trendsData);
      setAlerts(alertsData);
      setLoading(false);
    };

    loadData();
  }, []);

  const getDirectionIcon = (direction: string) => {
    switch (direction) {
      case 'up':
        return <TrendingUpIcon className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingDownIcon className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'declining':
        return 'text-red-600 bg-red-100';
      case 'emerging':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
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

  const filteredTrends = trends.filter(trend => {
    const matchesCategory = selectedCategory === 'all' || trend.category === selectedCategory;
    const matchesDirection = selectedDirection === 'all' || trend.direction === selectedDirection;
    const matchesSearch = trend.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         trend.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesDirection && matchesSearch;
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
          <h1 className="text-2xl font-bold text-gray-900">Market Trends</h1>
          <p className="text-gray-600">AI-powered market trend analysis and predictions</p>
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

      {/* Alerts Section */}
      {showAlerts && alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Bell className="w-5 h-5 text-orange-500" />
              <span>Trend Alerts</span>
            </h2>
            <button
              onClick={() => setShowAlerts(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-l-4 ${
                  alert.severity === 'high' ? 'border-red-500 bg-red-50' :
                  alert.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-green-500 bg-green-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getAlertSeverityColor(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              <option value="Fashion">Fashion</option>
              <option value="Sports">Sports</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Direction</label>
            <select
              value={selectedDirection}
              onChange={(e) => setSelectedDirection(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Directions</option>
              <option value="up">Upward</option>
              <option value="down">Downward</option>
              <option value="stable">Stable</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search trends..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2">
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Trends Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Active Trends</h3>
            <Brain className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">{trends.filter(t => t.status === 'active').length}</div>
          <p className="text-sm text-gray-600 mt-1">Currently monitored</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg. Confidence</h3>
            <Target className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {Math.round(trends.reduce((acc, t) => acc + t.confidence, 0) / trends.length)}%
          </div>
          <p className="text-sm text-gray-600 mt-1">Prediction accuracy</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Data Points</h3>
            <Activity className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {trends.reduce((acc, t) => acc + t.dataPoints, 0).toLocaleString()}
          </div>
          <p className="text-sm text-gray-600 mt-1">Total analyzed</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Trend Strength Distribution" className="bg-white rounded-lg shadow p-6">
          <DoughnutChart data={trendStrengthData} />
        </ChartContainer>
        <ChartContainer title="Category Trends" className="bg-white rounded-lg shadow p-6">
          <BarChart data={categoryTrendsData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Prediction Accuracy by Category" className="bg-white rounded-lg shadow p-6">
        <BarChart data={predictionAccuracyData} />
      </ChartContainer>

      {/* Trends List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Market Trends</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trend
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Direction
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Strength
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Impact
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
              {filteredTrends.map(trend => (
                <tr key={trend.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{trend.name}</div>
                      <div className="text-sm text-gray-500">{trend.category}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getDirectionIcon(trend.direction)}
                      <span className="text-sm text-gray-900 capitalize">{trend.direction}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${trend.strength}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">{trend.strength}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{trend.confidence}%</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getImpactColor(trend.impact)}`}>
                      {trend.impact}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(trend.status)}`}>
                      {trend.status}
                    </span>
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
    </div>
  );
};

export default MarketTrendsPage; 