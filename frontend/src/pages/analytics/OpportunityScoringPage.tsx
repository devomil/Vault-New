import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package,
  ShoppingCart, Globe, Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus,
  Calendar, Bell, Brain, Lightbulb, Star, DollarSign, Percent, TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon, X, RefreshCw, Filter as FilterIcon, SortAsc, SortDesc
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface Opportunity {
  id: string;
  name: string;
  type: 'product' | 'market' | 'vendor' | 'category';
  category: string;
  score: number;
  confidence: number;
  potentialRevenue: number;
  riskLevel: 'low' | 'medium' | 'high';
  timeToMarket: number; // in days
  investmentRequired: number;
  marketSize: number;
  competitionLevel: 'low' | 'medium' | 'high';
  growthRate: number;
  description: string;
  factors: string[];
  status: 'identified' | 'analyzing' | 'recommended' | 'implemented';
  lastUpdated: string;
}

interface OpportunityAlert {
  id: string;
  opportunityId: string;
  type: 'score_increase' | 'market_shift' | 'competitor_activity' | 'risk_change';
  severity: 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  read: boolean;
}

interface ScoringFactor {
  name: string;
  weight: number;
  score: number;
  description: string;
}

const OpportunityScoringPage: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [alerts, setAlerts] = useState<OpportunityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<string>('all');
  const [showAlerts, setShowAlerts] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'score' | 'potentialRevenue' | 'growthRate'>('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Mock data
  const opportunitiesData: Opportunity[] = [
    {
      id: '1',
      name: 'Smart Home Security Systems',
      type: 'product',
      category: 'Electronics',
      score: 92,
      confidence: 88,
      potentialRevenue: 2500000,
      riskLevel: 'medium',
      timeToMarket: 45,
      investmentRequired: 150000,
      marketSize: 8500000,
      competitionLevel: 'medium',
      growthRate: 18.5,
      description: 'High-demand smart home security products with growing market',
      factors: ['Market growth', 'Low competition', 'High margins'],
      status: 'recommended',
      lastUpdated: '2024-01-20T10:30:00Z'
    },
    {
      id: '2',
      name: 'Eco-Friendly Kitchen Products',
      type: 'category',
      category: 'Home & Garden',
      score: 87,
      confidence: 92,
      potentialRevenue: 1800000,
      riskLevel: 'low',
      timeToMarket: 30,
      investmentRequired: 80000,
      marketSize: 12000000,
      competitionLevel: 'low',
      growthRate: 22.3,
      description: 'Sustainable kitchen products with strong consumer demand',
      factors: ['Sustainability trend', 'Consumer awareness', 'Regulatory support'],
      status: 'analyzing',
      lastUpdated: '2024-01-20T09:15:00Z'
    },
    {
      id: '3',
      name: 'Fitness Technology Integration',
      type: 'market',
      category: 'Sports',
      score: 78,
      confidence: 75,
      potentialRevenue: 3200000,
      riskLevel: 'high',
      timeToMarket: 90,
      investmentRequired: 300000,
      marketSize: 15000000,
      competitionLevel: 'high',
      growthRate: 15.7,
      description: 'Integration of fitness technology with existing products',
      factors: ['Technology advancement', 'Health consciousness', 'High investment'],
      status: 'identified',
      lastUpdated: '2024-01-20T08:45:00Z'
    },
    {
      id: '4',
      name: 'Premium Electronics Vendor',
      type: 'vendor',
      category: 'Electronics',
      score: 85,
      confidence: 90,
      potentialRevenue: 1200000,
      riskLevel: 'low',
      timeToMarket: 15,
      investmentRequired: 50000,
      marketSize: 8000000,
      competitionLevel: 'medium',
      growthRate: 12.4,
      description: 'New premium electronics vendor with exclusive products',
      factors: ['Exclusive products', 'Quality reputation', 'Competitive pricing'],
      status: 'implemented',
      lastUpdated: '2024-01-20T07:30:00Z'
    }
  ];

  const alertsData: OpportunityAlert[] = [
    {
      id: '1',
      opportunityId: '1',
      type: 'score_increase',
      severity: 'high',
      message: 'Smart Home Security Systems score increased to 92 (was 87)',
      timestamp: '2024-01-20T10:30:00Z',
      read: false
    },
    {
      id: '2',
      opportunityId: '2',
      type: 'market_shift',
      severity: 'medium',
      message: 'New competitor entered Eco-Friendly Kitchen Products market',
      timestamp: '2024-01-20T09:15:00Z',
      read: true
    },
    {
      id: '3',
      opportunityId: '3',
      type: 'risk_change',
      severity: 'low',
      message: 'Fitness Technology Integration risk level updated to high',
      timestamp: '2024-01-20T08:45:00Z',
      read: false
    }
  ];

  const scoreDistributionData = {
    labels: ['90-100', '80-89', '70-79', '60-69', '50-59'],
    datasets: [{
      data: [2, 5, 8, 3, 1],
      backgroundColor: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5'],
      borderWidth: 0
    }]
  };

  const opportunityTypeData = {
    labels: ['Product', 'Market', 'Vendor', 'Category'],
    datasets: [{
      label: 'Average Score',
      data: [92, 78, 85, 87],
      backgroundColor: '#3B82F6',
      borderColor: '#2563EB',
      borderWidth: 2
    }]
  };

  const revenuePotentialData = {
    labels: ['Smart Home Security', 'Eco-Friendly Kitchen', 'Fitness Technology', 'Premium Electronics'],
    datasets: [{
      label: 'Potential Revenue ($K)',
      data: [2500, 1800, 3200, 1200],
      backgroundColor: '#8B5CF6',
      borderColor: '#7C3AED',
      borderWidth: 2
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setOpportunities(opportunitiesData);
      setAlerts(alertsData);
      setLoading(false);
    };

    loadData();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'high':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getCompetitionColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'high':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'implemented':
        return 'text-green-600 bg-green-100';
      case 'recommended':
        return 'text-blue-600 bg-blue-100';
      case 'analyzing':
        return 'text-yellow-600 bg-yellow-100';
      case 'identified':
        return 'text-gray-600 bg-gray-100';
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredOpportunities = opportunities
    .filter(opp => {
      const matchesType = selectedType === 'all' || opp.type === selectedType;
      const matchesCategory = selectedCategory === 'all' || opp.category === selectedCategory;
      const matchesRisk = selectedRiskLevel === 'all' || opp.riskLevel === selectedRiskLevel;
      const matchesSearch = opp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           opp.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesCategory && matchesRisk && matchesSearch;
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
          <h1 className="text-2xl font-bold text-gray-900">Opportunity Scoring</h1>
          <p className="text-gray-600">AI-powered opportunity identification and scoring</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Brain className="w-4 h-4" />
            <span>Generate Insights</span>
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
              <span>Opportunity Alerts</span>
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

      {/* Filters and Search */}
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
              <option value="market">Market</option>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Risk Level</label>
            <select
              value={selectedRiskLevel}
              onChange={(e) => setSelectedRiskLevel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Risk Levels</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="score">Score</option>
              <option value="potentialRevenue">Revenue</option>
              <option value="growthRate">Growth Rate</option>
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
                <SortDesc className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSortOrder('asc')}
                className={`flex-1 px-3 py-2 border rounded-r-lg ${
                  sortOrder === 'asc' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                }`}
              >
                <SortAsc className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search opportunities..."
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
            <h3 className="text-lg font-semibold text-gray-900">Avg. Score</h3>
            <Star className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {Math.round(opportunities.reduce((acc, opp) => acc + opp.score, 0) / opportunities.length)}
          </div>
          <p className="text-sm text-gray-600 mt-1">Overall opportunity score</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Revenue</h3>
            <DollarSign className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {formatCurrency(opportunities.reduce((acc, opp) => acc + opp.potentialRevenue, 0))}
          </div>
          <p className="text-sm text-gray-600 mt-1">Potential revenue</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg. Growth</h3>
            <TrendingUp className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {opportunities.reduce((acc, opp) => acc + opp.growthRate, 0) / opportunities.length}%
          </div>
          <p className="text-sm text-gray-600 mt-1">Market growth rate</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Low Risk</h3>
            <Shield className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">
            {opportunities.filter(opp => opp.riskLevel === 'low').length}
          </div>
          <p className="text-sm text-gray-600 mt-1">Low-risk opportunities</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Score Distribution" className="bg-white rounded-lg shadow p-6">
          <DoughnutChart data={scoreDistributionData} />
        </ChartContainer>
        <ChartContainer title="Opportunity Types" className="bg-white rounded-lg shadow p-6">
          <BarChart data={opportunityTypeData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Revenue Potential by Opportunity" className="bg-white rounded-lg shadow p-6">
        <BarChart data={revenuePotentialData} />
      </ChartContainer>

      {/* Opportunities List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Opportunities</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Opportunity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Growth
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
              {filteredOpportunities.map(opportunity => (
                <tr key={opportunity.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{opportunity.name}</div>
                      <div className="text-sm text-gray-500">{opportunity.category} • {opportunity.type}</div>
                      <div className="text-xs text-gray-400 mt-1">{opportunity.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${opportunity.score}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getScoreColor(opportunity.score)}`}>
                        {opportunity.score}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(opportunity.potentialRevenue)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {opportunity.timeToMarket} days
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRiskColor(opportunity.riskLevel)}`}>
                      {opportunity.riskLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-1">
                      <TrendingUpIcon className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-gray-900">{opportunity.growthRate}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(opportunity.status)}`}>
                      {opportunity.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <Target className="w-4 h-4" />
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

export default OpportunityScoringPage; 