import React, { useState } from 'react';
import { Brain, TrendingUp, TrendingDown, DollarSign, Package, Truck, Settings, BarChart3, Target, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface PurchaseRecommendation {
  id: string;
  productId: string;
  productName: string;
  recommendation: 'warehouse' | 'dropship' | 'hybrid';
  confidence: number;
  reasoning: string;
  profitability: {
    warehouse: number;
    dropship: number;
    difference: number;
  };
  riskScore: number;
  marketDemand: number;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected' | 'implemented';
}

const mockRecommendations: PurchaseRecommendation[] = [
  {
    id: '1',
    productId: 'PROD-001',
    productName: 'Wireless Bluetooth Headphones',
    recommendation: 'warehouse',
    confidence: 87,
    reasoning: 'High demand, consistent pricing, good profit margins',
    profitability: {
      warehouse: 45.50,
      dropship: 32.20,
      difference: 13.30
    },
    riskScore: 0.15,
    marketDemand: 0.85,
    createdAt: '2025-07-14T10:00:00Z',
    status: 'approved'
  },
  {
    id: '2',
    productId: 'PROD-002',
    productName: 'Smartphone Case Premium',
    recommendation: 'dropship',
    confidence: 92,
    reasoning: 'Low inventory risk, high variety demand, seasonal fluctuations',
    profitability: {
      warehouse: 8.50,
      dropship: 12.80,
      difference: -4.30
    },
    riskScore: 0.25,
    marketDemand: 0.65,
    createdAt: '2025-07-14T09:30:00Z',
    status: 'pending'
  },
  {
    id: '3',
    productId: 'PROD-003',
    productName: 'Gaming Mouse RGB',
    recommendation: 'hybrid',
    confidence: 78,
    reasoning: 'Moderate demand with seasonal spikes, balanced approach recommended',
    profitability: {
      warehouse: 22.40,
      dropship: 18.90,
      difference: 3.50
    },
    riskScore: 0.35,
    marketDemand: 0.72,
    createdAt: '2025-07-14T08:45:00Z',
    status: 'implemented'
  }
];

const recommendationColors = {
  'warehouse': 'bg-blue-100 text-blue-800',
  'dropship': 'bg-green-100 text-green-800',
  'hybrid': 'bg-purple-100 text-purple-800'
};

const statusColors = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'approved': 'bg-green-100 text-green-800',
  'rejected': 'bg-red-100 text-red-800',
  'implemented': 'bg-blue-100 text-blue-800'
};

const statusIcons = {
  'pending': Clock,
  'approved': CheckCircle,
  'rejected': AlertTriangle,
  'implemented': CheckCircle
};

export default function PurchasingAIPage() {
  const [recommendations, setRecommendations] = useState<PurchaseRecommendation[]>(mockRecommendations);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedRecommendation, setSelectedRecommendation] = useState<string>('all');

  const filteredRecommendations = recommendations.filter(rec => {
    const matchesStatus = selectedStatus === 'all' || rec.status === selectedStatus;
    const matchesRecommendation = selectedRecommendation === 'all' || rec.recommendation === selectedRecommendation;
    return matchesStatus && matchesRecommendation;
  });

  const totalSavings = recommendations
    .filter(r => r.status === 'implemented')
    .reduce((sum, r) => sum + Math.max(0, r.profitability.difference), 0);

  const averageConfidence = recommendations.length > 0 
    ? recommendations.reduce((sum, r) => sum + r.confidence, 0) / recommendations.length 
    : 0;

  const handleStatusChange = (id: string, newStatus: PurchaseRecommendation['status']) => {
    setRecommendations(recs => 
      recs.map(rec => rec.id === id ? { ...rec, status: newStatus } : rec)
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchasing AI Dashboard</h1>
          <p className="text-gray-600">AI-powered recommendations for warehouse vs. dropship decisions</p>
        </div>
        <Button className="flex items-center gap-2">
          <Brain className="h-4 w-4" />
          Analyze New Product
        </Button>
      </div>

      {/* AI Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Savings</p>
              <p className="text-2xl font-bold text-gray-900">${totalSavings.toFixed(2)}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="ml-1 text-sm text-green-600">+15.3%</span>
            <span className="ml-2 text-sm text-gray-500">vs last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">AI Confidence</p>
              <p className="text-2xl font-bold text-gray-900">{averageConfidence.toFixed(1)}%</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <TrendingUp className="h-4 w-4 text-blue-500" />
            <span className="ml-1 text-sm text-blue-600">+2.1%</span>
            <span className="ml-2 text-sm text-gray-500">improvement</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Warehouse Decisions</p>
              <p className="text-2xl font-bold text-gray-900">
                {recommendations.filter(r => r.recommendation === 'warehouse').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Stock management</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Dropship Decisions</p>
              <p className="text-2xl font-bold text-gray-900">
                {recommendations.filter(r => r.recommendation === 'dropship').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-orange-100">
              <Truck className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Direct shipping</span>
          </div>
        </Card>
      </div>

      {/* AI Configuration Quick Access */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">AI Configuration</h3>
          <Button variant="outline" size="sm" className="flex items-center gap-1">
            <Settings className="h-4 w-4" />
            Configure AI
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-gray-900">Confidence Threshold</span>
            </div>
            <p className="text-sm text-gray-600">Minimum 75% confidence for auto-approval</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-medium text-gray-900">Profit Margin Target</span>
            </div>
            <p className="text-sm text-gray-600">Minimum 20% margin for warehouse decisions</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <span className="font-medium text-gray-900">Risk Tolerance</span>
            </div>
            <p className="text-sm text-gray-600">Maximum 0.4 risk score for warehouse</p>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <select
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="implemented">Implemented</option>
          </select>

          <select
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={selectedRecommendation}
            onChange={(e) => setSelectedRecommendation(e.target.value)}
          >
            <option value="all">All Recommendations</option>
            <option value="warehouse">Warehouse</option>
            <option value="dropship">Dropship</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>
      </Card>

      {/* Recommendations List */}
      <Card className="p-6">
        <div className="space-y-4">
          {filteredRecommendations.map((rec) => {
            const StatusIcon = statusIcons[rec.status];
            const isProfitPositive = rec.profitability.difference > 0;
            
            return (
              <div key={rec.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{rec.productName}</h3>
                      <Badge className={recommendationColors[rec.recommendation]}>
                        {rec.recommendation.charAt(0).toUpperCase() + rec.recommendation.slice(1)}
                      </Badge>
                      <Badge className={statusColors[rec.status]}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {rec.status}
                      </Badge>
                      <Badge className="bg-gray-100 text-gray-800">
                        {rec.confidence}% confidence
                      </Badge>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{rec.reasoning}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                      <div className="text-sm">
                        <span className="text-gray-500">Warehouse Profit:</span>
                        <span className="ml-1 font-medium text-gray-900">${rec.profitability.warehouse}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Dropship Profit:</span>
                        <span className="ml-1 font-medium text-gray-900">${rec.profitability.dropship}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Difference:</span>
                        <span className={`ml-1 font-medium ${isProfitPositive ? 'text-green-600' : 'text-red-600'}`}>
                          {isProfitPositive ? '+' : ''}${rec.profitability.difference.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Risk Score:</span>
                        <span className="ml-1 font-medium text-gray-900">{(rec.riskScore * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Created: {new Date(rec.createdAt).toLocaleDateString()}</span>
                      <span>Market Demand: {(rec.marketDemand * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {rec.status === 'pending' && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex items-center gap-1 text-green-600"
                          onClick={() => handleStatusChange(rec.id, 'approved')}
                        >
                          <CheckCircle className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex items-center gap-1 text-red-600"
                          onClick={() => handleStatusChange(rec.id, 'rejected')}
                        >
                          <AlertTriangle className="h-4 w-4" />
                          Reject
                        </Button>
                      </>
                    )}
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <BarChart3 className="h-4 w-4" />
                      Details
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
          
          {filteredRecommendations.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Brain className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No recommendations found</h3>
              <p className="text-gray-600 mb-4">
                {selectedStatus !== 'all' || selectedRecommendation !== 'all' 
                  ? 'Try adjusting your filters'
                  : 'Start analyzing products to get AI recommendations'
                }
              </p>
              {selectedStatus === 'all' && selectedRecommendation === 'all' && (
                <Button className="flex items-center gap-2 mx-auto">
                  <Brain className="h-4 w-4" />
                  Analyze First Product
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
} 