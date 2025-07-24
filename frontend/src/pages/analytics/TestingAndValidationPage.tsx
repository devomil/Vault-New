import React, { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Clock, Eye, Search,
  Filter, Download, Settings, BarChart3, PieChart, Activity, Users, Package, ShoppingCart, Globe,
  Award, Zap, Shield, ArrowUpRight, ArrowDownRight, Minus, Calendar, Bell, Brain, Lightbulb,
  TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, X, RefreshCw, Percent,
  TestTube, CheckCircle as CheckCircleIcon, XCircle, AlertTriangle as AlertTriangleIcon, Play, Pause, FileText
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface TestSuite {
  id: string;
  name: string;
  category: 'unit' | 'integration' | 'performance' | 'data_quality' | 'security';
  status: 'running' | 'passed' | 'failed' | 'pending';
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  duration: number; // in seconds
  lastRun: string;
  nextRun: string;
  description: string;
}

interface TestResult {
  id: string;
  testSuiteId: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped' | 'running';
  duration: number;
  errorMessage?: string;
  timestamp: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface DataValidation {
  id: string;
  name: string;
  type: 'schema' | 'data_quality' | 'business_rules' | 'performance';
  status: 'valid' | 'invalid' | 'warning' | 'running';
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  warningRecords: number;
  lastValidated: string;
  rules: ValidationRule[];
}

interface ValidationRule {
  id: string;
  name: string;
  description: string;
  status: 'passed' | 'failed' | 'warning';
  affectedRecords: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface QualityMetric {
  id: string;
  name: string;
  category: 'completeness' | 'accuracy' | 'consistency' | 'timeliness';
  currentValue: number;
  targetValue: number;
  status: 'excellent' | 'good' | 'warning' | 'poor';
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
}

const TestingAndValidationPage: React.FC = () => {
  const [testSuites, setTestSuites] = useState<TestSuite[]>([]);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [dataValidations, setDataValidations] = useState<DataValidation[]>([]);
  const [qualityMetrics, setQualityMetrics] = useState<QualityMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showFailedTests, setShowFailedTests] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Mock data
  const testSuitesData: TestSuite[] = [
    {
      id: '1',
      name: 'Analytics API Tests',
      category: 'integration',
      status: 'passed',
      totalTests: 45,
      passedTests: 43,
      failedTests: 1,
      skippedTests: 1,
      duration: 125,
      lastRun: '2024-01-20T10:30:00Z',
      nextRun: '2024-01-20T11:30:00Z',
      description: 'Comprehensive API endpoint testing'
    },
    {
      id: '2',
      name: 'Data Quality Validation',
      category: 'data_quality',
      status: 'running',
      totalTests: 28,
      passedTests: 25,
      failedTests: 2,
      skippedTests: 1,
      duration: 85,
      lastRun: '2024-01-20T10:25:00Z',
      nextRun: '2024-01-20T11:25:00Z',
      description: 'Data integrity and quality checks'
    },
    {
      id: '3',
      name: 'Performance Load Tests',
      category: 'performance',
      status: 'passed',
      totalTests: 15,
      passedTests: 15,
      failedTests: 0,
      skippedTests: 0,
      duration: 320,
      lastRun: '2024-01-20T10:20:00Z',
      nextRun: '2024-01-20T12:20:00Z',
      description: 'System performance under load'
    },
    {
      id: '4',
      name: 'Security Penetration Tests',
      category: 'security',
      status: 'failed',
      totalTests: 22,
      passedTests: 20,
      failedTests: 2,
      skippedTests: 0,
      duration: 180,
      lastRun: '2024-01-20T10:15:00Z',
      nextRun: '2024-01-20T11:15:00Z',
      description: 'Security vulnerability assessment'
    }
  ];

  const testResultsData: TestResult[] = [
    {
      id: '1',
      testSuiteId: '1',
      name: 'GET /api/analytics/dashboard - Success Response',
      status: 'passed',
      duration: 2.5,
      timestamp: '2024-01-20T10:30:00Z',
      category: 'API',
      priority: 'high'
    },
    {
      id: '2',
      testSuiteId: '1',
      name: 'POST /api/analytics/forecast - Data Validation',
      status: 'failed',
      duration: 1.8,
      errorMessage: 'Expected status 200, got 400',
      timestamp: '2024-01-20T10:30:00Z',
      category: 'API',
      priority: 'critical'
    },
    {
      id: '3',
      testSuiteId: '2',
      name: 'Data Completeness Check',
      status: 'passed',
      duration: 5.2,
      timestamp: '2024-01-20T10:25:00Z',
      category: 'Data Quality',
      priority: 'high'
    },
    {
      id: '4',
      testSuiteId: '2',
      name: 'Data Accuracy Validation',
      status: 'failed',
      duration: 3.1,
      errorMessage: '5% of records failed accuracy check',
      timestamp: '2024-01-20T10:25:00Z',
      category: 'Data Quality',
      priority: 'medium'
    }
  ];

  const dataValidationsData: DataValidation[] = [
    {
      id: '1',
      name: 'Marketplace Data Validation',
      type: 'data_quality',
      status: 'valid',
      totalRecords: 125000,
      validRecords: 124500,
      invalidRecords: 450,
      warningRecords: 50,
      lastValidated: '2024-01-20T10:30:00Z',
      rules: [
        {
          id: '1',
          name: 'Required Fields Check',
          description: 'All required fields must be present',
          status: 'passed',
          affectedRecords: 0,
          severity: 'high'
        },
        {
          id: '2',
          name: 'Data Type Validation',
          description: 'Data types must match schema',
          status: 'passed',
          affectedRecords: 0,
          severity: 'medium'
        }
      ]
    },
    {
      id: '2',
      name: 'Financial Data Validation',
      type: 'business_rules',
      status: 'warning',
      totalRecords: 75000,
      validRecords: 74200,
      invalidRecords: 600,
      warningRecords: 200,
      lastValidated: '2024-01-20T10:30:00Z',
      rules: [
        {
          id: '3',
          name: 'Balance Reconciliation',
          description: 'Account balances must reconcile',
          status: 'warning',
          affectedRecords: 200,
          severity: 'high'
        }
      ]
    }
  ];

  const qualityMetricsData: QualityMetric[] = [
    {
      id: '1',
      name: 'Data Completeness',
      category: 'completeness',
      currentValue: 99.6,
      targetValue: 99.5,
      status: 'excellent',
      trend: 'up',
      lastUpdated: '2024-01-20T10:30:00Z'
    },
    {
      id: '2',
      name: 'Data Accuracy',
      category: 'accuracy',
      currentValue: 98.2,
      targetValue: 99.0,
      status: 'good',
      trend: 'stable',
      lastUpdated: '2024-01-20T10:30:00Z'
    },
    {
      id: '3',
      name: 'Data Consistency',
      category: 'consistency',
      currentValue: 97.8,
      targetValue: 98.0,
      status: 'warning',
      trend: 'down',
      lastUpdated: '2024-01-20T10:30:00Z'
    },
    {
      id: '4',
      name: 'Data Timeliness',
      category: 'timeliness',
      currentValue: 99.9,
      targetValue: 99.5,
      status: 'excellent',
      trend: 'up',
      lastUpdated: '2024-01-20T10:30:00Z'
    }
  ];

  const testResultsTrendData = {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    datasets: [{
      label: 'Pass Rate %',
      data: [95.2, 96.8, 97.1, 96.5, 97.8, 98.2],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const testCategoryData = {
    labels: ['Integration', 'Data Quality', 'Performance', 'Security', 'Unit'],
    datasets: [{
      label: 'Pass Rate %',
      data: [95.6, 89.3, 100.0, 90.9, 98.5],
      backgroundColor: ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444'],
      borderColor: ['#2563EB', '#059669', '#7C3AED', '#D97706', '#DC2626'],
      borderWidth: 2
    }]
  };

  const qualityMetricsChartData = {
    labels: ['Completeness', 'Accuracy', 'Consistency', 'Timeliness'],
    datasets: [{
      label: 'Quality Score %',
      data: [99.6, 98.2, 97.8, 99.9],
      backgroundColor: '#8B5CF6',
      borderColor: '#7C3AED',
      borderWidth: 2
    }]
  };

  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setTestSuites(testSuitesData);
      setTestResults(testResultsData);
      setDataValidations(dataValidationsData);
      setQualityMetrics(qualityMetricsData);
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
      case 'passed':
      case 'valid':
      case 'excellent':
      case 'good':
        return 'text-green-600 bg-green-100';
      case 'warning':
      case 'running':
        return 'text-yellow-600 bg-yellow-100';
      case 'failed':
      case 'invalid':
      case 'poor':
        return 'text-red-600 bg-red-100';
      case 'skipped':
      case 'pending':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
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

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingDownIcon className="w-4 h-4 text-red-500" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-gray-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const filteredTestSuites = testSuites.filter(suite => {
    const matchesCategory = selectedCategory === 'all' || suite.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || suite.status === selectedStatus;
    const matchesSearch = suite.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const failedTests = testResults.filter(result => result.status === 'failed');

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
          <h1 className="text-2xl font-bold text-gray-900">Testing & Validation</h1>
          <p className="text-gray-600">Comprehensive testing and data quality validation</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
              autoRefresh ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {autoRefresh ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{autoRefresh ? 'Auto Refresh On' : 'Auto Refresh Off'}</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <TestTube className="w-4 h-4" />
            <span>Run All Tests</span>
          </button>
        </div>
      </div>

      {/* Failed Tests Alert */}
      {showFailedTests && failedTests.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <AlertTriangleIcon className="w-5 h-5 text-red-500" />
              <span>Failed Tests ({failedTests.length})</span>
            </h2>
            <button
              onClick={() => setShowFailedTests(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {failedTests.slice(0, 3).map(test => (
              <div
                key={test.id}
                className="p-4 rounded-lg border-l-4 border-red-500 bg-red-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-sm font-medium text-gray-900">{test.name}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(test.priority)}`}>
                        {test.priority}
                      </span>
                    </div>
                    {test.errorMessage && (
                      <p className="text-sm text-red-600 mb-2">{test.errorMessage}</p>
                    )}
                    <div className="flex space-x-4 text-xs text-gray-500">
                      <span>Duration: {formatDuration(test.duration)}</span>
                      <span>Category: {test.category}</span>
                      <span>{new Date(test.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-900">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-900">
                      <Play className="w-4 h-4" />
                    </button>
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
            <h3 className="text-lg font-semibold text-gray-900">Test Pass Rate</h3>
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-600">96.8%</div>
          <p className="text-sm text-gray-600 mt-1">110 tests passed</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Data Quality</h3>
            <TestTube className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-blue-600">98.9%</div>
          <p className="text-sm text-gray-600 mt-1">200k records validated</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Active Tests</h3>
            <Activity className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-3xl font-bold text-purple-600">1</div>
          <p className="text-sm text-gray-600 mt-1">Currently running</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Failed Tests</h3>
            <XCircle className="w-5 h-5 text-red-500" />
          </div>
          <div className="text-3xl font-bold text-red-600">{failedTests.length}</div>
          <p className="text-sm text-gray-600 mt-1">Require attention</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Test Results Trend" className="bg-white rounded-lg shadow p-6">
          <LineChart data={testResultsTrendData} />
        </ChartContainer>
        <ChartContainer title="Test Category Performance" className="bg-white rounded-lg shadow p-6">
          <BarChart data={testCategoryData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Data Quality Metrics" className="bg-white rounded-lg shadow p-6">
        <BarChart data={qualityMetricsChartData} />
      </ChartContainer>

      {/* Test Suites */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Test Suites</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Test Suite
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Results
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Run
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTestSuites.map(suite => (
                <tr key={suite.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{suite.name}</div>
                      <div className="text-sm text-gray-500">{suite.description}</div>
                      <div className="text-xs text-gray-400">{suite.category}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(suite.status)}`}>
                      {suite.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {suite.passedTests}/{suite.totalTests} passed
                    </div>
                    <div className="text-xs text-gray-500">
                      {suite.failedTests} failed, {suite.skippedTests} skipped
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatDuration(suite.duration)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(suite.lastRun).toLocaleTimeString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      Next: {new Date(suite.nextRun).toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <Play className="w-4 h-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Quality Metrics */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Data Quality Metrics</h2>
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
                  Target
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trend
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {qualityMetrics.map(metric => (
                <tr key={metric.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{metric.name}</div>
                      <div className="text-sm text-gray-500">{metric.category}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {metric.currentValue}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{metric.targetValue}%</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(metric.status)}`}>
                      {metric.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getTrendIcon(metric.trend)}
                      <span className="text-sm text-gray-900">{metric.trend}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <TestTube className="w-4 h-4" />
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

export default TestingAndValidationPage; 