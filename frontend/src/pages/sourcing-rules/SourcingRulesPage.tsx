import React, { useState } from 'react';
import { Plus, Search, Filter, Settings, BarChart3, TestTube, Save, Trash2, Edit, Eye } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface SourcingRule {
  id: string;
  name: string;
  description: string;
  algorithm: 'cost-based' | 'percentage-based' | 'inventory-limit' | 'risk-distribution';
  status: 'active' | 'inactive' | 'draft';
  priority: number;
  createdAt: string;
  updatedAt: string;
  conditions: any[];
  vendorAllocations: any[];
}

const mockSourcingRules: SourcingRule[] = [
  {
    id: '1',
    name: 'High-Value Electronics Rule',
    description: 'Optimize sourcing for high-value electronics with cost-based algorithm',
    algorithm: 'cost-based',
    status: 'active',
    priority: 1,
    createdAt: '2025-07-14T10:00:00Z',
    updatedAt: '2025-07-14T10:00:00Z',
    conditions: [],
    vendorAllocations: []
  },
  {
    id: '2',
    name: 'Bulk Items Distribution',
    description: 'Distribute bulk items across multiple vendors for risk management',
    algorithm: 'risk-distribution',
    status: 'active',
    priority: 2,
    createdAt: '2025-07-13T15:30:00Z',
    updatedAt: '2025-07-13T15:30:00Z',
    conditions: [],
    vendorAllocations: []
  },
  {
    id: '3',
    name: 'Fast-Moving Consumer Goods',
    description: 'Percentage-based allocation for fast-moving consumer goods',
    algorithm: 'percentage-based',
    status: 'draft',
    priority: 3,
    createdAt: '2025-07-12T09:15:00Z',
    updatedAt: '2025-07-12T09:15:00Z',
    conditions: [],
    vendorAllocations: []
  }
];

const algorithmColors = {
  'cost-based': 'bg-blue-100 text-blue-800',
  'percentage-based': 'bg-green-100 text-green-800',
  'inventory-limit': 'bg-yellow-100 text-yellow-800',
  'risk-distribution': 'bg-purple-100 text-purple-800'
};

const statusColors = {
  'active': 'bg-green-100 text-green-800',
  'inactive': 'bg-gray-100 text-gray-800',
  'draft': 'bg-yellow-100 text-yellow-800'
};

export default function SourcingRulesPage() {
  const [rules, setRules] = useState<SourcingRule[]>(mockSourcingRules);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const filteredRules = rules.filter(rule => {
    const matchesSearch = rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAlgorithm = selectedAlgorithm === 'all' || rule.algorithm === selectedAlgorithm;
    const matchesStatus = selectedStatus === 'all' || rule.status === selectedStatus;
    
    return matchesSearch && matchesAlgorithm && matchesStatus;
  });

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sourcing Rules</h1>
          <p className="text-gray-600">Configure intelligent sourcing strategies for your products</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create New Rule
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Rules</p>
              <p className="text-2xl font-bold text-gray-900">{rules.length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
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
            <div className="p-3 rounded-full bg-green-100">
              <Settings className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Draft Rules</p>
              <p className="text-2xl font-bold text-gray-900">
                {rules.filter(r => r.status === 'draft').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-yellow-100">
              <Edit className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Algorithms Used</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(rules.map(r => r.algorithm)).size}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <TestTube className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search rules by name or description..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex gap-4">
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
            >
              <option value="all">All Algorithms</option>
              <option value="cost-based">Cost-Based</option>
              <option value="percentage-based">Percentage-Based</option>
              <option value="inventory-limit">Inventory Limit</option>
              <option value="risk-distribution">Risk Distribution</option>
            </select>

            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Rules List */}
      <Card className="p-6">
        <div className="space-y-4">
          {filteredRules.map((rule) => (
            <div key={rule.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{rule.name}</h3>
                    <Badge className={algorithmColors[rule.algorithm]}>
                      {rule.algorithm.replace('-', ' ')}
                    </Badge>
                    <Badge className={statusColors[rule.status]}>
                      {rule.status}
                    </Badge>
                    <Badge className="bg-gray-100 text-gray-800">
                      Priority {rule.priority}
                    </Badge>
                  </div>
                  <p className="text-gray-600 mb-3">{rule.description}</p>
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
                    <TestTube className="h-4 w-4" />
                    Test
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                    onClick={() => handleDeleteRule(rule.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {filteredRules.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <BarChart3 className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No sourcing rules found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedAlgorithm !== 'all' || selectedStatus !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'Create your first sourcing rule to get started'
                }
              </p>
              {!searchTerm && selectedAlgorithm === 'all' && selectedStatus === 'all' && (
                <Button className="flex items-center gap-2 mx-auto">
                  <Plus className="h-4 w-4" />
                  Create First Rule
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
} 