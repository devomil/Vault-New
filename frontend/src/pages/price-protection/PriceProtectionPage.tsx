import React, { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, Settings, BarChart3, Eye, Edit, Trash2, Shield, Target } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface PriceProtectionRule {
  id: string;
  name: string;
  description: string;
  type: 'minimum-price' | 'maximum-price' | 'competitor-match' | 'percentage-drop';
  status: 'active' | 'inactive' | 'draft';
  priority: number;
  conditions: {
    field: string;
    operator: string;
    value: string | number;
  }[];
  actions: {
    type: string;
    value: string | number;
  }[];
  createdAt: string;
  updatedAt: string;
}

interface PriceViolation {
  id: string;
  productId: string;
  productName: string;
  marketplace: string;
  ruleId: string;
  ruleName: string;
  violationType: 'below-minimum' | 'above-maximum' | 'competitor-beaten' | 'percentage-drop';
  currentPrice: number;
  targetPrice: number;
  difference: number;
  competitorPrice?: number;
  competitorName?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'resolved' | 'ignored';
  detectedAt: string;
  resolvedAt?: string;
}

interface PriceHistory {
  id: string;
  productId: string;
  marketplace: string;
  price: number;
  competitorPrice?: number;
  competitorName?: string;
  timestamp: string;
  change: number;
  changePercentage: number;
}

const mockPriceProtectionRules: PriceProtectionRule[] = [
  {
    id: '1',
    name: 'Electronics Minimum Price',
    description: 'Maintain minimum 20% profit margin on electronics',
    type: 'minimum-price',
    status: 'active',
    priority: 1,
    conditions: [
      { field: 'category', operator: 'equals', value: 'electronics' },
      { field: 'profit_margin', operator: 'less_than', value: 20 }
    ],
    actions: [
      { type: 'adjust_price', value: 'increase_to_minimum' }
    ],
    createdAt: '2025-07-14T08:00:00Z',
    updatedAt: '2025-07-14T08:00:00Z'
  },
  {
    id: '2',
    name: 'Competitor Price Match',
    description: 'Match competitor prices within 5% margin',
    type: 'competitor-match',
    status: 'active',
    priority: 2,
    conditions: [
      { field: 'competitor_price_difference', operator: 'greater_than', value: 5 }
    ],
    actions: [
      { type: 'adjust_price', value: 'match_competitor' }
    ],
    createdAt: '2025-07-13T15:30:00Z',
    updatedAt: '2025-07-13T15:30:00Z'
  },
  {
    id: '3',
    name: 'Flash Sale Protection',
    description: 'Prevent prices from dropping more than 15% in 24 hours',
    type: 'percentage-drop',
    status: 'draft',
    priority: 3,
    conditions: [
      { field: 'price_change_24h', operator: 'less_than', value: -15 }
    ],
    actions: [
      { type: 'freeze_price', value: '24_hours' }
    ],
    createdAt: '2025-07-12T09:15:00Z',
    updatedAt: '2025-07-12T09:15:00Z'
  }
];

const mockPriceViolations: PriceViolation[] = [
  {
    id: '1',
    productId: 'PROD-001',
    productName: 'Wireless Bluetooth Headphones',
    marketplace: 'Amazon',
    ruleId: '1',
    ruleName: 'Electronics Minimum Price',
    violationType: 'below-minimum',
    currentPrice: 299.99,
    targetPrice: 349.99,
    difference: -50.00,
    severity: 'high',
    status: 'pending',
    detectedAt: '2025-07-14T10:30:00Z'
  },
  {
    id: '2',
    productId: 'PROD-002',
    productName: 'Smartphone Case Premium',
    marketplace: 'Amazon',
    ruleId: '2',
    ruleName: 'Competitor Price Match',
    violationType: 'competitor-beaten',
    currentPrice: 24.99,
    targetPrice: 19.99,
    difference: 5.00,
    competitorPrice: 19.99,
    competitorName: 'Walmart',
    severity: 'medium',
    status: 'resolved',
    detectedAt: '2025-07-14T09:15:00Z',
    resolvedAt: '2025-07-14T09:45:00Z'
  },
  {
    id: '3',
    productId: 'PROD-003',
    productName: 'Gaming Mouse RGB',
    marketplace: 'Amazon',
    ruleId: '3',
    ruleName: 'Flash Sale Protection',
    violationType: 'percentage-drop',
    currentPrice: 79.99,
    targetPrice: 89.99,
    difference: -10.00,
    severity: 'low',
    status: 'ignored',
    detectedAt: '2025-07-14T08:00:00Z'
  }
];

const mockPriceHistory: PriceHistory[] = [
  {
    id: '1',
    productId: 'PROD-001',
    marketplace: 'Amazon',
    price: 349.99,
    timestamp: '2025-07-14T10:00:00Z',
    change: 0,
    changePercentage: 0
  },
  {
    id: '2',
    productId: 'PROD-001',
    marketplace: 'Amazon',
    price: 299.99,
    competitorPrice: 289.99,
    competitorName: 'Walmart',
    timestamp: '2025-07-14T10:30:00Z',
    change: -50.00,
    changePercentage: -14.3
  },
  {
    id: '3',
    productId: 'PROD-002',
    marketplace: 'Amazon',
    price: 24.99,
    timestamp: '2025-07-14T09:00:00Z',
    change: 0,
    changePercentage: 0
  },
  {
    id: '4',
    productId: 'PROD-002',
    marketplace: 'Amazon',
    price: 19.99,
    competitorPrice: 19.99,
    competitorName: 'Walmart',
    timestamp: '2025-07-14T09:45:00Z',
    change: -5.00,
    changePercentage: -20.0
  }
];

const ruleTypeColors = {
  'minimum-price': 'bg-red-100 text-red-800',
  'maximum-price': 'bg-blue-100 text-blue-800',
  'competitor-match': 'bg-green-100 text-green-800',
  'percentage-drop': 'bg-yellow-100 text-yellow-800'
};

const statusColors = {
  'active': 'bg-green-100 text-green-800',
  'inactive': 'bg-gray-100 text-gray-800',
  'draft': 'bg-yellow-100 text-yellow-800'
};

const severityColors = {
  'low': 'bg-green-100 text-green-800',
  'medium': 'bg-yellow-100 text-yellow-800',
  'high': 'bg-orange-100 text-orange-800',
  'critical': 'bg-red-100 text-red-800'
};

const violationStatusColors = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'resolved': 'bg-green-100 text-green-800',
  'ignored': 'bg-gray-100 text-gray-800'
};

export default function PriceProtectionPage() {
  const [rules, setRules] = useState<PriceProtectionRule[]>(mockPriceProtectionRules);
  const [violations, setViolations] = useState<PriceViolation[]>(mockPriceViolations);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>(mockPriceHistory);
  const [selectedRule, setSelectedRule] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const filteredViolations = violations.filter(violation => {
    const matchesRule = selectedRule === 'all' || violation.ruleId === selectedRule;
    const matchesSeverity = selectedSeverity === 'all' || violation.severity === selectedSeverity;
    const matchesStatus = selectedStatus === 'all' || violation.status === selectedStatus;
    return matchesRule && matchesSeverity && matchesStatus;
  });

  const totalSavings = violations
    .filter(v => v.status === 'resolved')
    .reduce((sum, v) => sum + Math.abs(v.difference), 0);

  const activeViolations = violations.filter(v => v.status === 'pending').length;
  const criticalViolations = violations.filter(v => v.severity === 'critical' && v.status === 'pending').length;

  const handleViolationAction = (violationId: string, action: 'resolve' | 'ignore') => {
    setViolations(violations.map(v => {
      if (v.id === violationId) {
        return {
          ...v,
          status: action === 'resolve' ? 'resolved' : 'ignored',
          resolvedAt: action === 'resolve' ? new Date().toISOString() : undefined
        };
      }
      return v;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Price Protection</h1>
          <p className="text-gray-600">Monitor and protect your pricing strategy across all marketplaces</p>
        </div>
        <Button className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Create Protection Rule
        </Button>
      </div>

      {/* Price Protection Stats */}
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
            <span className="ml-1 text-sm text-green-600">+12.5%</span>
            <span className="ml-2 text-sm text-gray-500">vs last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Violations</p>
              <p className="text-2xl font-bold text-gray-900">{activeViolations}</p>
            </div>
            <div className="p-3 rounded-full bg-red-100">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Require attention</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{criticalViolations}</p>
            </div>
            <div className="p-3 rounded-full bg-orange-100">
              <Target className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Immediate action needed</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Rules</p>
              <p className="text-2xl font-bold text-gray-900">
                {rules.filter(r => r.status === 'active').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Protection rules</span>
          </div>
        </Card>
      </div>

      {/* Price Protection Rules */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Protection Rules</h3>
          <Button variant="outline" size="sm" className="flex items-center gap-1">
            <Settings className="h-4 w-4" />
            Manage Rules
          </Button>
        </div>

        <div className="space-y-4">
          {rules.map((rule) => (
            <div key={rule.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{rule.name}</h4>
                    <Badge className={ruleTypeColors[rule.type]}>
                      {rule.type.replace('-', ' ')}
                    </Badge>
                    <Badge className={statusColors[rule.status]}>
                      {rule.status}
                    </Badge>
                    <Badge className="bg-gray-100 text-gray-800">
                      Priority {rule.priority}
                    </Badge>
                  </div>
                  
                  <p className="text-gray-600 mb-3">{rule.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div className="text-sm">
                      <span className="text-gray-500">Conditions:</span>
                      <span className="ml-1 font-medium text-gray-900">
                        {rule.conditions.length} condition{rule.conditions.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Actions:</span>
                      <span className="ml-1 font-medium text-gray-900">
                        {rule.actions.length} action{rule.actions.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Created: {new Date(rule.createdAt).toLocaleDateString()}</span>
                    <span>Updated: {new Date(rule.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center gap-1">
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center gap-1">
                    <BarChart3 className="h-4 w-4" />
                    Test
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Price Violations */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Price Violations</h3>
          <div className="flex gap-2">
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedRule}
              onChange={(e) => setSelectedRule(e.target.value)}
            >
              <option value="all">All Rules</option>
              {rules.map(rule => (
                <option key={rule.id} value={rule.id}>{rule.name}</option>
              ))}
            </select>
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="ignored">Ignored</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredViolations.map((violation) => {
            const isPositive = violation.difference > 0;
            
            return (
              <div key={violation.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{violation.productName}</h4>
                      <Badge className="bg-blue-100 text-blue-800">
                        {violation.marketplace}
                      </Badge>
                      <Badge className={severityColors[violation.severity]}>
                        {violation.severity}
                      </Badge>
                      <Badge className={violationStatusColors[violation.status]}>
                        {violation.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                      <div className="text-sm">
                        <span className="text-gray-500">Current Price:</span>
                        <span className="ml-1 font-medium text-gray-900">${violation.currentPrice}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Target Price:</span>
                        <span className="ml-1 font-medium text-gray-900">${violation.targetPrice}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Difference:</span>
                        <span className={`ml-1 font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                          {isPositive ? '+' : ''}${violation.difference.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Rule:</span>
                        <span className="ml-1 font-medium text-gray-900">{violation.ruleName}</span>
                      </div>
                    </div>
                    
                    {violation.competitorPrice && (
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <span>Competitor: {violation.competitorName} - ${violation.competitorPrice}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Detected: {new Date(violation.detectedAt).toLocaleDateString()}</span>
                      {violation.resolvedAt && (
                        <span>Resolved: {new Date(violation.resolvedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {violation.status === 'pending' && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex items-center gap-1 text-green-600"
                          onClick={() => handleViolationAction(violation.id, 'resolve')}
                        >
                          <CheckCircle className="h-4 w-4" />
                          Resolve
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex items-center gap-1 text-gray-600"
                          onClick={() => handleViolationAction(violation.id, 'ignore')}
                        >
                          <Clock className="h-4 w-4" />
                          Ignore
                        </Button>
                      </>
                    )}
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      Details
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
          
          {filteredViolations.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Shield className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No price violations found</h3>
              <p className="text-gray-600 mb-4">
                {selectedRule !== 'all' || selectedSeverity !== 'all' || selectedStatus !== 'all' 
                  ? 'Try adjusting your filters'
                  : 'Great! Your prices are protected and within acceptable ranges'
                }
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Price History Chart Placeholder */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Price History</h3>
          <Button variant="outline" size="sm" className="flex items-center gap-1">
            <BarChart3 className="h-4 w-4" />
            View Full History
          </Button>
        </div>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
          <div className="text-center">
            <span className="text-4xl mb-2">📊</span>
            <p className="text-gray-500">Price history chart will be displayed here</p>
            <p className="text-sm text-gray-400">Showing price trends and competitor comparisons</p>
          </div>
        </div>
      </Card>
    </div>
  );
} 