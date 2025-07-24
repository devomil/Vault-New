import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Search,
  Filter,
  Download,
  Settings,
  BarChart3,
  PieChart,
  Activity,
  Users,
  Package,
  ShoppingCart,
  Globe,
  Award,
  Zap,
  Shield,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';
import ChartContainer from '../../components/analytics/charts/ChartContainer';
import LineChart from '../../components/analytics/charts/LineChart';
import BarChart from '../../components/analytics/charts/BarChart';
import DoughnutChart from '../../components/analytics/charts/DoughnutChart';

interface Competitor {
  id: string;
  name: string;
  marketShare: number;
  priceIndex: number;
  productCount: number;
  rating: number;
  status: 'active' | 'declining' | 'growing' | 'stable';
  lastUpdated: string;
  priceTrend: 'up' | 'down' | 'stable';
  marketTrend: 'up' | 'down' | 'stable';
  alerts: Alert[];
}

interface Alert {
  id: string;
  type: 'price_change' | 'market_share' | 'new_product' | 'rating_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  read: boolean;
}

interface PriceComparison {
  productId: string;
  productName: string;
  ourPrice: number;
  competitorPrices: {
    competitor: string;
    price: number;
    difference: number;
  }[];
  marketAverage: number;
  pricePosition: 'lowest' | 'average' | 'highest';
}

const CompetitiveAnalysisPage: React.FC = () => {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [priceComparisons, setPriceComparisons] = useState<PriceComparison[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompetitor, setSelectedCompetitor] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAlerts, setShowAlerts] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Competitors Data
  const competitorsData: Competitor[] = [
    {
      id: 'competitor_a',
      name: 'Competitor A',
      marketShare: 18.2,
      priceIndex: 1.05,
      productCount: 1250,
      rating: 4.3,
      status: 'growing',
      lastUpdated: new Date().toISOString(),
      priceTrend: 'up',
      marketTrend: 'up',
      alerts: [
        {
          id: 'alert_1',
          type: 'price_change',
          severity: 'medium',
          message: 'Competitor A increased prices by 5% on electronics category',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false
        }
      ]
    },
    {
      id: 'competitor_b',
      name: 'Competitor B',
      marketShare: 15.8,
      priceIndex: 0.95,
      productCount: 980,
      rating: 4.1,
      status: 'stable',
      lastUpdated: new Date().toISOString(),
      priceTrend: 'stable',
      marketTrend: 'stable',
      alerts: []
    },
    {
      id: 'competitor_c',
      name: 'Competitor C',
      marketShare: 11.3,
      priceIndex: 1.12,
      productCount: 750,
      rating: 4.5,
      status: 'declining',
      lastUpdated: new Date().toISOString(),
      priceTrend: 'down',
      marketTrend: 'down',
      alerts: [
        {
          id: 'alert_2',
          type: 'market_share',
          severity: 'high',
          message: 'Competitor C lost 2% market share in Q4',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          read: false
        }
      ]
    },
    {
      id: 'competitor_d',
      name: 'Competitor D',
      marketShare: 8.7,
      priceIndex: 0.88,
      productCount: 520,
      rating: 3.9,
      status: 'growing',
      lastUpdated: new Date().toISOString(),
      priceTrend: 'up',
      marketTrend: 'up',
      alerts: []
    }
  ];

  // Price Comparisons Data
  const priceComparisonsData: PriceComparison[] = [
    {
      productId: 'prod_1',
      productName: 'Wireless Headphones',
      ourPrice: 89.99,
      competitorPrices: [
        { competitor: 'Competitor A', price: 94.99, difference: 5.00 },
        { competitor: 'Competitor B', price: 87.99, difference: -2.00 },
        { competitor: 'Competitor C', price: 99.99, difference: 10.00 },
        { competitor: 'Competitor D', price: 82.99, difference: -7.00 }
      ],
      marketAverage: 91.24,
      pricePosition: 'average'
    },
    {
      productId: 'prod_2',
      productName: 'Smartphone Case',
      ourPrice: 24.99,
      competitorPrices: [
        { competitor: 'Competitor A', price: 29.99, difference: 5.00 },
        { competitor: 'Competitor B', price: 22.99, difference: -2.00 },
        { competitor: 'Competitor C', price: 34.99, difference: 10.00 },
        { competitor: 'Competitor D', price: 19.99, difference: -5.00 }
      ],
      marketAverage: 27.24,
      pricePosition: 'lowest'
    },
    {
      productId: 'prod_3',
      productName: 'Laptop Stand',
      ourPrice: 45.99,
      competitorPrices: [
        { competitor: 'Competitor A', price: 42.99, difference: -3.00 },
        { competitor: 'Competitor B', price: 48.99, difference: 3.00 },
        { competitor: 'Competitor C', price: 39.99, difference: -6.00 },
        { competitor: 'Competitor D', price: 52.99, difference: 7.00 }
      ],
      marketAverage: 46.24,
      pricePosition: 'average'
    }
  ];

  // Chart Data
  const marketShareData = {
    labels: ['Our Company', 'Competitor A', 'Competitor B', 'Competitor C', 'Competitor D', 'Others'],
    datasets: [
      {
        label: 'Market Share',
        data: [12.5, 18.2, 15.8, 11.3, 8.7, 33.5],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(156, 163, 175, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(239, 68, 68)',
          'rgb(245, 158, 11)',
          'rgb(16, 185, 129)',
          'rgb(139, 92, 246)',
          'rgb(156, 163, 175)',
        ],
        borderWidth: 2,
      }
    ]
  };

  const priceTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Our Company',
        data: [100, 102, 98, 105, 103, 107, 104, 106, 108, 110, 112, 115],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: false,
        tension: 0.4,
      },
      {
        label: 'Competitor A',
        data: [100, 103, 101, 106, 104, 108, 105, 107, 109, 111, 113, 116],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: false,
        tension: 0.4,
      },
      {
        label: 'Competitor B',
        data: [100, 99, 97, 102, 100, 104, 101, 103, 105, 107, 109, 112],
        borderColor: 'rgb(245, 158, 11)',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: false,
        tension: 0.4,
      }
    ]
  };

  const competitiveMetricsData = {
    labels: ['Price Competitiveness', 'Product Range', 'Customer Rating', 'Market Share', 'Growth Rate'],
    datasets: [
      {
        label: 'Our Company',
        data: [85, 78, 92, 75, 88],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
      },
      {
        label: 'Competitor A',
        data: [82, 85, 87, 90, 92],
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 2,
      },
      {
        label: 'Competitor B',
        data: [88, 72, 84, 78, 85],
        backgroundColor: 'rgba(245, 158, 11, 0.8)',
        borderColor: 'rgb(245, 158, 11)',
        borderWidth: 2,
      }
    ]
  };

  useEffect(() => {
    const loadData = () => {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        setCompetitors(competitorsData);
        setPriceComparisons(priceComparisonsData);
        setAlerts(competitorsData.flatMap(c => c.alerts));
        setLoading(false);
      }, 1000);
    };

    loadData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'growing': return 'bg-green-100 text-green-800';
      case 'declining': return 'bg-red-100 text-red-800';
      case 'stable': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <ArrowUpRight className="w-4 h-4 text-green-500" />;
      case 'down': return <ArrowDownRight className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPricePositionColor = (position: string) => {
    switch (position) {
      case 'lowest': return 'bg-green-100 text-green-800';
      case 'highest': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const filteredCompetitors = competitors.filter(competitor => {
    const matchesSearch = competitor.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading competitive analysis...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Competitive Analysis</h1>
          <p className="text-gray-600">Monitor competitors, track market share, and analyze pricing strategies</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Alerts Section */}
      {showAlerts && alerts.length > 0 && (
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Competitive Alerts</h2>
            <button
              onClick={() => setShowAlerts(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 border rounded-lg ${getAlertSeverityColor(alert.severity)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5" />
                    <span className="font-medium">{alert.message}</span>
                  </div>
                  <span className="text-sm opacity-75">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Competitors Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredCompetitors.map((competitor) => (
          <div key={competitor.id} className="bg-white rounded-lg border p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">{competitor.name}</h3>
              <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(competitor.status)}`}>
                {competitor.status}
              </span>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Market Share</span>
                <span className="font-semibold">{competitor.marketShare}%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Price Index</span>
                <div className="flex items-center space-x-1">
                  <span className="font-semibold">{competitor.priceIndex}</span>
                  {getTrendIcon(competitor.priceTrend)}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Products</span>
                <span className="font-semibold">{competitor.productCount.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Rating</span>
                <div className="flex items-center space-x-1">
                  <span className="font-semibold">{competitor.rating}</span>
                  <Award className="w-4 h-4 text-yellow-500" />
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Last updated</span>
                  <span>{new Date(competitor.lastUpdated).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer 
          title="Market Share Distribution"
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

        <ChartContainer 
          title="Price Trend Comparison"
          onRefresh={() => console.log('Refresh price trend data')}
          onExport={() => console.log('Export price trend chart')}
          onSettings={() => console.log('Price trend chart settings')}
        >
          <LineChart 
            data={priceTrendData}
            height={300}
          />
        </ChartContainer>
      </div>

      {/* Price Comparison Table */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Price Comparison Analysis</h2>
          <p className="text-gray-600">Detailed price comparison across competitors</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Our Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Market Average
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Competitor Prices
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {priceComparisons.map((comparison) => (
                <tr key={comparison.productId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{comparison.productName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">
                      ${comparison.ourPrice.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      ${comparison.marketAverage.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-xs px-2 py-1 rounded-full ${getPricePositionColor(comparison.pricePosition)}`}>
                      {comparison.pricePosition}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {comparison.competitorPrices.map((comp, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{comp.competitor}:</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">${comp.price.toFixed(2)}</span>
                            <span className={`text-xs ${
                              comp.difference > 0 ? 'text-red-600' : 'text-green-600'
                            }`}>
                              {comp.difference > 0 ? '+' : ''}{comp.difference.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Competitive Metrics Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ChartContainer 
            title="Competitive Metrics Comparison"
            onRefresh={() => console.log('Refresh competitive metrics data')}
            onExport={() => console.log('Export competitive metrics chart')}
            onSettings={() => console.log('Competitive metrics chart settings')}
          >
            <BarChart 
              data={competitiveMetricsData}
              height={300}
              horizontal={true}
            />
          </ChartContainer>
        </div>
      </div>
    </div>
  );
};

export default CompetitiveAnalysisPage; 