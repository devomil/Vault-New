import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Database, 
  RefreshCw, 
  Settings, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Download,
  Upload,
  MapPin,
  Link,
  TestTube,
  BarChart3,
  Activity,
  Calendar,
  FileText,
  Wifi,
  WifiOff,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  Globe,
  Shield,
  Zap,
  Users,
  Package
} from 'lucide-react';

interface VendorConnector {
  id: string;
  name: string;
  type: 'api' | 'sftp' | 'ftp' | 'webhook' | 'database';
  vendor: string;
  status: 'active' | 'inactive' | 'error' | 'testing';
  lastConnected: string;
  connectionString: string;
  credentials: {
    username?: string;
    apiKey?: string;
    certificate?: string;
  };
  config: {
    timeout: number;
    retryAttempts: number;
    syncFrequency: string;
  };
}

interface VendorRegistry {
  id: string;
  name: string;
  code: string;
  type: 'distributor' | 'manufacturer' | 'wholesaler' | 'marketplace';
  status: 'active' | 'inactive' | 'pending';
  connectors: string[];
  totalProducts: number;
  lastSync: string;
  syncStatus: 'success' | 'failed' | 'in_progress' | 'pending';
  performance: {
    uptime: number;
    responseTime: number;
    errorRate: number;
    syncSuccessRate: number;
  };
}

interface ConnectionTest {
  id: string;
  connectorId: string;
  connectorName: string;
  testType: 'connection' | 'authentication' | 'data_access' | 'sync_test';
  status: 'success' | 'failed' | 'in_progress';
  startTime: string;
  endTime?: string;
  duration?: number;
  details: {
    endpoint?: string;
    responseTime?: number;
    dataRetrieved?: number;
    errors?: string[];
  };
}

interface VendorPerformance {
  vendorId: string;
  vendorName: string;
  period: string;
  metrics: {
    totalSyncs: number;
    successfulSyncs: number;
    failedSyncs: number;
    averageSyncTime: number;
    totalProducts: number;
    newProducts: number;
    updatedProducts: number;
    deletedProducts: number;
    uptime: number;
    averageResponseTime: number;
    errorRate: number;
  };
  trends: {
    syncSuccessRate: number[];
    responseTime: number[];
    productCount: number[];
  };
}

interface CatalogSync {
  id: string;
  vendorId: string;
  vendorName: string;
  syncType: 'full' | 'incremental' | 'manual';
  status: 'success' | 'failed' | 'in_progress' | 'pending';
  startTime: string;
  endTime?: string;
  duration?: number;
  productsProcessed: number;
  productsAdded: number;
  productsUpdated: number;
  productsDeleted: number;
  errors: string[];
  logFile?: string;
}

const VendorIntegrationPage: React.FC = () => {
  const [connectors, setConnectors] = useState<VendorConnector[]>([]);
  const [vendorRegistry, setVendorRegistry] = useState<VendorRegistry[]>([]);
  const [connectionTests, setConnectionTests] = useState<ConnectionTest[]>([]);
  const [vendorPerformance, setVendorPerformance] = useState<VendorPerformance[]>([]);
  const [catalogSyncs, setCatalogSyncs] = useState<CatalogSync[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - replace with API calls
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock connectors data
      const mockConnectors: VendorConnector[] = [
        {
          id: '1',
          name: 'Ingram Micro API',
          type: 'api',
          vendor: 'Ingram Micro',
          status: 'active',
          lastConnected: '2025-01-14T10:30:00Z',
          connectionString: 'https://api.ingrammicro.com/v1',
          credentials: { apiKey: '***' },
          config: { timeout: 30, retryAttempts: 3, syncFrequency: 'daily' }
        },
        {
          id: '2',
          name: 'Tech Data SFTP',
          type: 'sftp',
          vendor: 'Tech Data',
          status: 'active',
          lastConnected: '2025-01-14T09:00:00Z',
          connectionString: 'sftp://sftp.techdata.com',
          credentials: { username: 'vault_user', certificate: '/certs/td_cert.pem' },
          config: { timeout: 60, retryAttempts: 5, syncFrequency: 'daily' }
        },
        {
          id: '3',
          name: 'D&H Webhook',
          type: 'webhook',
          vendor: 'D&H Distributing',
          status: 'inactive',
          lastConnected: '2025-01-13T15:00:00Z',
          connectionString: 'https://webhook.dh.com/events',
          credentials: { apiKey: '***' },
          config: { timeout: 10, retryAttempts: 2, syncFrequency: 'realtime' }
        }
      ];

      // Mock vendor registry data
      const mockVendorRegistry: VendorRegistry[] = [
        {
          id: '1',
          name: 'Ingram Micro',
          code: 'INGRAM',
          type: 'distributor',
          status: 'active',
          connectors: ['Ingram Micro API'],
          totalProducts: 250000,
          lastSync: '2025-01-14T10:30:00Z',
          syncStatus: 'success',
          performance: {
            uptime: 99.8,
            responseTime: 250,
            errorRate: 0.2,
            syncSuccessRate: 98.5
          }
        },
        {
          id: '2',
          name: 'Tech Data',
          code: 'TECHDATA',
          type: 'distributor',
          status: 'active',
          connectors: ['Tech Data SFTP'],
          totalProducts: 180000,
          lastSync: '2025-01-14T09:00:00Z',
          syncStatus: 'success',
          performance: {
            uptime: 99.5,
            responseTime: 450,
            errorRate: 0.5,
            syncSuccessRate: 97.2
          }
        },
        {
          id: '3',
          name: 'D&H Distributing',
          code: 'DH',
          type: 'distributor',
          status: 'inactive',
          connectors: ['D&H Webhook'],
          totalProducts: 95000,
          lastSync: '2025-01-13T15:00:00Z',
          syncStatus: 'failed',
          performance: {
            uptime: 85.0,
            responseTime: 1200,
            errorRate: 15.0,
            syncSuccessRate: 65.0
          }
        }
      ];

      setConnectors(mockConnectors);
      setVendorRegistry(mockVendorRegistry);
      setLoading(false);
    };

    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'success': return 'text-green-600 bg-green-100';
      case 'inactive':
      case 'failed': return 'text-red-600 bg-red-100';
      case 'testing':
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      case 'pending': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConnectorTypeIcon = (type: string) => {
    switch (type) {
      case 'api': return <Globe className="h-4 w-4" />;
      case 'sftp': return <Server className="h-4 w-4" />;
      case 'webhook': return <Zap className="h-4 w-4" />;
      case 'database': return <Database className="h-4 w-4" />;
      default: return <Link className="h-4 w-4" />;
    }
  };

  const testConnection = (connectorId: string) => {
    console.log(`Testing connection for connector ${connectorId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading Vendor Integration...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Integration Management</h1>
          <p className="text-gray-600">Manage universal connectors, vendor registry, and performance monitoring</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Connector
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Connectors</p>
              <p className="text-2xl font-bold text-green-600">
                {connectors.filter(c => c.status === 'active').length}/{connectors.length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-green-500">
              <Link className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Vendors</p>
              <p className="text-2xl font-bold text-blue-600">
                {vendorRegistry.filter(v => v.status === 'active').length}/{vendorRegistry.length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-blue-500">
              <Users className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-purple-600">
                {vendorRegistry.reduce((sum, v) => sum + v.totalProducts, 0).toLocaleString()}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <Package className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Success Rate</p>
              <p className="text-2xl font-bold text-indigo-600">
                {Math.round(vendorRegistry.reduce((sum, v) => sum + v.performance.syncSuccessRate, 0) / vendorRegistry.length)}%
              </p>
            </div>
            <div className="p-3 rounded-full bg-indigo-500">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'connectors', name: 'Universal Connectors', icon: Link },
              { id: 'registry', name: 'Vendor Registry', icon: Users },
              { id: 'testing', name: 'Connection Testing', icon: TestTube },
              { id: 'performance', name: 'Performance', icon: Activity },
              { id: 'catalogs', name: 'Catalog Sync', icon: Database }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Connector Status */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Connector Status</h3>
                  <div className="space-y-3">
                    {connectors.map((connector) => (
                      <div key={connector.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div className="flex items-center space-x-3">
                          {getConnectorTypeIcon(connector.type)}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{connector.name}</p>
                            <p className="text-xs text-gray-500">{connector.vendor}</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(connector.status)}`}>
                          {connector.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vendor Performance */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Vendor Performance</h3>
                  <div className="space-y-3">
                    {vendorRegistry.slice(0, 3).map((vendor) => (
                      <div key={vendor.id} className="p-3 bg-white rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium text-gray-900">{vendor.name}</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(vendor.syncStatus)}`}>
                            {vendor.syncStatus}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                          <div>Uptime: {vendor.performance.uptime}%</div>
                          <div>Success: {vendor.performance.syncSuccessRate}%</div>
                          <div>Response: {vendor.performance.responseTime}ms</div>
                          <div>Errors: {vendor.performance.errorRate}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Universal Connectors Tab */}
          {activeTab === 'connectors' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Universal Connectors</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  New Connector
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Connector
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Connected
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {connectors.map((connector) => (
                      <tr key={connector.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getConnectorTypeIcon(connector.type)}
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{connector.name}</div>
                              <div className="text-sm text-gray-500">{connector.connectionString}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="capitalize text-sm text-gray-900">{connector.type}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {connector.vendor}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(connector.status)}`}>
                            {connector.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(connector.lastConnected).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => testConnection(connector.id)}
                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                          >
                            Test
                          </button>
                          <button className="text-gray-600 hover:text-gray-900 mr-3">Edit</button>
                          <button className="text-red-600 hover:text-red-900">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Vendor Registry Tab */}
          {activeTab === 'registry' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Vendor Registry</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Vendor
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Products
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Performance
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {vendorRegistry.map((vendor) => (
                      <tr key={vendor.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{vendor.name}</div>
                          <div className="text-sm text-gray-500">{vendor.code}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="capitalize text-sm text-gray-900">{vendor.type}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(vendor.status)}`}>
                            {vendor.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{vendor.totalProducts.toLocaleString()}</div>
                          <div className="text-sm text-gray-500">
                            Last sync: {new Date(vendor.lastSync).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{vendor.performance.syncSuccessRate}% success</div>
                          <div className="text-sm text-gray-500">{vendor.performance.responseTime}ms avg</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          <button className="text-gray-600 hover:text-gray-900 mr-3">Edit</button>
                          <button className="text-red-600 hover:text-red-900">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Connection Testing Tab */}
          {activeTab === 'testing' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Connection Testing</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <TestTube className="h-4 w-4 mr-2" />
                  Run All Tests
                </button>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <AlertTriangle className="h-5 w-5 text-yellow-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">Connection Testing</h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>Test connections, authentication, and data access for all vendor connectors.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {connectors.map((connector) => (
                  <div key={connector.id} className="bg-white p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        {getConnectorTypeIcon(connector.type)}
                        <span className="ml-2 text-sm font-medium text-gray-900">{connector.name}</span>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(connector.status)}`}>
                        {connector.status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <button className="w-full text-left text-sm text-indigo-600 hover:text-indigo-900">
                        • Test Connection
                      </button>
                      <button className="w-full text-left text-sm text-indigo-600 hover:text-indigo-900">
                        • Test Authentication
                      </button>
                      <button className="w-full text-left text-sm text-indigo-600 hover:text-indigo-900">
                        • Test Data Access
                      </button>
                      <button className="w-full text-left text-sm text-indigo-600 hover:text-indigo-900">
                        • Run Sync Test
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Performance Tab */}
          {activeTab === 'performance' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Performance Monitoring</h3>
                <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Performance Metrics */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Metrics</h3>
                  <div className="space-y-4">
                    {vendorRegistry.map((vendor) => (
                      <div key={vendor.id} className="bg-white p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-gray-900">{vendor.name}</h4>
                          <span className="text-sm text-gray-500">{vendor.performance.syncSuccessRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${vendor.performance.syncSuccessRate}%` }}
                          ></div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-gray-500">
                          <div>Uptime: {vendor.performance.uptime}%</div>
                          <div>Response: {vendor.performance.responseTime}ms</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Performance Trends */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Trends</h3>
                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Sync Success Rate Trend</h4>
                      <div className="h-32 bg-gray-100 rounded flex items-end justify-around p-2">
                        {[85, 92, 88, 95, 91, 89, 93].map((value, index) => (
                          <div 
                            key={index}
                            className="bg-indigo-500 rounded-t"
                            style={{ height: `${value}%`, width: '8px' }}
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Catalog Sync Tab */}
          {activeTab === 'catalogs' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Catalog Synchronization</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sync All Catalogs
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <Database className="h-5 w-5 text-blue-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">Catalog Sync Status</h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>Monitor product catalog synchronization across all vendor integrations.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vendorRegistry.map((vendor) => (
                  <div key={vendor.id} className="bg-white p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900">{vendor.name}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(vendor.syncStatus)}`}>
                        {vendor.syncStatus}
                      </span>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>Products: {vendor.totalProducts.toLocaleString()}</div>
                      <div>Last Sync: {new Date(vendor.lastSync).toLocaleDateString()}</div>
                      <div>Success Rate: {vendor.performance.syncSuccessRate}%</div>
                    </div>
                    <div className="mt-3">
                      <button className="w-full text-sm text-indigo-600 hover:text-indigo-900">
                        View Sync Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorIntegrationPage; 