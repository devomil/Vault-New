import React, { useState } from 'react';
import { Search, Target, BarChart3, Play, Pause, Clock, CheckCircle, AlertTriangle, Eye, Settings, Download, Filter } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface DiscoveryJob {
  id: string;
  name: string;
  type: 'upc' | 'mpn' | 'title' | 'brand';
  status: 'running' | 'completed' | 'failed' | 'paused';
  progress: number;
  totalItems: number;
  processedItems: number;
  matchesFound: number;
  confidence: number;
  createdAt: string;
  completedAt?: string;
  marketplaces: string[];
}

interface DiscoveryResult {
  id: string;
  productId: string;
  productName: string;
  marketplace: string;
  asin?: string;
  upc?: string;
  mpn?: string;
  confidence: number;
  price: number;
  availability: boolean;
  rating: number;
  reviewCount: number;
  discoveredAt: string;
}

const mockDiscoveryJobs: DiscoveryJob[] = [
  {
    id: '1',
    name: 'Electronics UPC Discovery',
    type: 'upc',
    status: 'completed',
    progress: 100,
    totalItems: 150,
    processedItems: 150,
    matchesFound: 142,
    confidence: 94.7,
    createdAt: '2025-07-14T08:00:00Z',
    completedAt: '2025-07-14T09:30:00Z',
    marketplaces: ['Amazon', 'Walmart', 'eBay']
  },
  {
    id: '2',
    name: 'Smartphone MPN Search',
    type: 'mpn',
    status: 'running',
    progress: 65,
    totalItems: 80,
    processedItems: 52,
    matchesFound: 48,
    confidence: 92.3,
    createdAt: '2025-07-14T10:00:00Z',
    marketplaces: ['Amazon', 'Best Buy']
  },
  {
    id: '3',
    name: 'Gaming Accessories Title Match',
    type: 'title',
    status: 'paused',
    progress: 30,
    totalItems: 200,
    processedItems: 60,
    matchesFound: 45,
    confidence: 78.5,
    createdAt: '2025-07-14T11:00:00Z',
    marketplaces: ['Amazon', 'eBay', 'Newegg']
  }
];

const mockDiscoveryResults: DiscoveryResult[] = [
  {
    id: '1',
    productId: 'PROD-001',
    productName: 'Sony WH-1000XM4 Wireless Headphones',
    marketplace: 'Amazon',
    asin: 'B0863TXGM3',
    upc: '027242871234',
    confidence: 98.5,
    price: 349.99,
    availability: true,
    rating: 4.6,
    reviewCount: 15420,
    discoveredAt: '2025-07-14T09:15:00Z'
  },
  {
    id: '2',
    productId: 'PROD-001',
    productName: 'Sony WH-1000XM4 Wireless Headphones',
    marketplace: 'Walmart',
    upc: '027242871234',
    confidence: 95.2,
    price: 359.99,
    availability: true,
    rating: 4.4,
    reviewCount: 8920,
    discoveredAt: '2025-07-14T09:18:00Z'
  },
  {
    id: '3',
    productId: 'PROD-002',
    productName: 'iPhone 14 Pro Case',
    marketplace: 'Amazon',
    asin: 'B0BGYV8X2M',
    mpn: 'IP14P-CASE-BLK',
    confidence: 87.3,
    price: 24.99,
    availability: true,
    rating: 4.2,
    reviewCount: 3420,
    discoveredAt: '2025-07-14T10:30:00Z'
  }
];

const statusColors = {
  'running': 'bg-blue-100 text-blue-800',
  'completed': 'bg-green-100 text-green-800',
  'failed': 'bg-red-100 text-red-800',
  'paused': 'bg-yellow-100 text-yellow-800'
};

const statusIcons = {
  'running': Play,
  'completed': CheckCircle,
  'failed': AlertTriangle,
  'paused': Pause
};

const typeColors = {
  'upc': 'bg-purple-100 text-purple-800',
  'mpn': 'bg-blue-100 text-blue-800',
  'title': 'bg-green-100 text-green-800',
  'brand': 'bg-orange-100 text-orange-800'
};

export default function MarketplaceDiscoveryPage() {
  const [jobs, setJobs] = useState<DiscoveryJob[]>(mockDiscoveryJobs);
  const [results, setResults] = useState<DiscoveryResult[]>(mockDiscoveryResults);
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredJobs = jobs.filter(job => {
    const matchesJob = selectedJob === 'all' || job.id === selectedJob;
    const matchesMarketplace = selectedMarketplace === 'all' || job.marketplaces.includes(selectedMarketplace);
    return matchesJob && matchesMarketplace;
  });

  const filteredResults = results.filter(result => {
    const matchesJob = selectedJob === 'all' || result.productId === selectedJob;
    const matchesMarketplace = selectedMarketplace === 'all' || result.marketplace === selectedMarketplace;
    const matchesSearch = result.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         result.asin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         result.upc?.includes(searchTerm) ||
                         result.mpn?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesJob && matchesMarketplace && matchesSearch;
  });

  const totalMatches = jobs.reduce((sum, job) => sum + job.matchesFound, 0);
  const averageConfidence = jobs.length > 0 
    ? jobs.reduce((sum, job) => sum + job.confidence, 0) / jobs.length 
    : 0;

  const handleJobAction = (jobId: string, action: 'start' | 'pause' | 'stop') => {
    setJobs(jobs.map(job => {
      if (job.id === jobId) {
        switch (action) {
          case 'start':
            return { ...job, status: 'running' as const };
          case 'pause':
            return { ...job, status: 'paused' as const };
          case 'stop':
            return { ...job, status: 'completed' as const, progress: 100 };
          default:
            return job;
        }
      }
      return job;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marketplace Discovery</h1>
          <p className="text-gray-600">Discover products across multiple marketplaces using UPC, MPN, and title matching</p>
        </div>
        <Button className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          New Discovery Job
        </Button>
      </div>

      {/* Discovery Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Matches</p>
              <p className="text-2xl font-bold text-gray-900">{totalMatches}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Across all marketplaces</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Confidence</p>
              <p className="text-2xl font-bold text-gray-900">{averageConfidence.toFixed(1)}%</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Match quality score</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Jobs</p>
              <p className="text-2xl font-bold text-gray-900">
                {jobs.filter(j => j.status === 'running').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <Play className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Currently processing</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Marketplaces</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(jobs.flatMap(j => j.marketplaces)).size}
              </p>
            </div>
            <div className="p-3 rounded-full bg-orange-100">
              <Eye className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-sm text-gray-500">Connected platforms</span>
          </div>
        </Card>
      </div>

      {/* Discovery Jobs */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Discovery Jobs</h3>
          <div className="flex gap-2">
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
            >
              <option value="all">All Jobs</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.name}</option>
              ))}
            </select>
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedMarketplace}
              onChange={(e) => setSelectedMarketplace(e.target.value)}
            >
              <option value="all">All Marketplaces</option>
              <option value="Amazon">Amazon</option>
              <option value="Walmart">Walmart</option>
              <option value="eBay">eBay</option>
              <option value="Best Buy">Best Buy</option>
              <option value="Newegg">Newegg</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const StatusIcon = statusIcons[job.status];
            
            return (
              <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{job.name}</h4>
                      <Badge className={typeColors[job.type]}>
                        {job.type.toUpperCase()}
                      </Badge>
                      <Badge className={statusColors[job.status]}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {job.status}
                      </Badge>
                      <Badge className="bg-gray-100 text-gray-800">
                        {job.confidence.toFixed(1)}% confidence
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                      <div className="text-sm">
                        <span className="text-gray-500">Progress:</span>
                        <span className="ml-1 font-medium text-gray-900">{job.progress}%</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Processed:</span>
                        <span className="ml-1 font-medium text-gray-900">{job.processedItems}/{job.totalItems}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Matches:</span>
                        <span className="ml-1 font-medium text-gray-900">{job.matchesFound}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Marketplaces:</span>
                        <span className="ml-1 font-medium text-gray-900">{job.marketplaces.join(', ')}</span>
                      </div>
                    </div>

                    {job.status === 'running' && (
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${job.progress}%` }}
                        ></div>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Created: {new Date(job.createdAt).toLocaleDateString()}</span>
                      {job.completedAt && (
                        <span>Completed: {new Date(job.completedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {job.status === 'running' && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex items-center gap-1"
                        onClick={() => handleJobAction(job.id, 'pause')}
                      >
                        <Pause className="h-4 w-4" />
                        Pause
                      </Button>
                    )}
                    {job.status === 'paused' && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex items-center gap-1"
                        onClick={() => handleJobAction(job.id, 'start')}
                      >
                        <Play className="h-4 w-4" />
                        Resume
                      </Button>
                    )}
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      View Results
                    </Button>
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <Download className="h-4 w-4" />
                      Export
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Discovery Results */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Discovery Results</h3>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product name, ASIN, UPC, or MPN..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredResults.map((result) => (
            <div key={result.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{result.productName}</h4>
                    <Badge className="bg-blue-100 text-blue-800">
                      {result.marketplace}
                    </Badge>
                    <Badge className="bg-green-100 text-green-800">
                      {result.confidence.toFixed(1)}% match
                    </Badge>
                    {result.asin && (
                      <Badge className="bg-gray-100 text-gray-800">
                        ASIN: {result.asin}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                    <div className="text-sm">
                      <span className="text-gray-500">Price:</span>
                      <span className="ml-1 font-medium text-gray-900">${result.price}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Rating:</span>
                      <span className="ml-1 font-medium text-gray-900">{result.rating}/5 ({result.reviewCount} reviews)</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Availability:</span>
                      <span className={`ml-1 font-medium ${result.availability ? 'text-green-600' : 'text-red-600'}`}>
                        {result.availability ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Discovered:</span>
                      <span className="ml-1 font-medium text-gray-900">
                        {new Date(result.discoveredAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  {(result.upc || result.mpn) && (
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {result.upc && <span>UPC: {result.upc}</span>}
                      {result.mpn && <span>MPN: {result.mpn}</span>}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    View Details
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center gap-1">
                    <Settings className="h-4 w-4" />
                    Configure
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {filteredResults.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Search className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No discovery results found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedJob !== 'all' || selectedMarketplace !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'Run a discovery job to find products across marketplaces'
                }
              </p>
              {!searchTerm && selectedJob === 'all' && selectedMarketplace === 'all' && (
                <Button className="flex items-center gap-2 mx-auto">
                  <Search className="h-4 w-4" />
                  Start Discovery Job
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
} 