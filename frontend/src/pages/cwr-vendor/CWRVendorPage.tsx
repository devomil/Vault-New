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
  Filter
} from 'lucide-react';

interface CWRConnection {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  status: 'connected' | 'disconnected' | 'error' | 'testing';
  lastConnected: string;
  lastSync: string;
  syncFrequency: 'hourly' | 'daily' | 'weekly' | 'manual';
  autoSync: boolean;
  sftpKeyPath?: string;
  password?: string;
}

interface ProductCatalog {
  id: string;
  vendorId: string;
  vendorName: string;
  totalProducts: number;
  lastSync: string;
  syncStatus: 'success' | 'in_progress' | 'failed' | 'pending';
  newProducts: number;
  updatedProducts: number;
  deletedProducts: number;
  syncDuration: number;
  errorMessage?: string;
}

interface VendorProductMapping {
  id: string;
  cwrSku: string;
  cwrProductName: string;
  internalSku: string;
  internalProductName: string;
  mappingStatus: 'mapped' | 'unmapped' | 'conflict' | 'pending';
  lastUpdated: string;
  confidence: number;
  suggestedMapping?: string;
}

interface SyncHistory {
  id: string;
  vendorId: string;
  vendorName: string;
  syncType: 'full' | 'incremental' | 'manual';
  status: 'success' | 'failed' | 'in_progress' | 'cancelled';
  startTime: string;
  endTime?: string;
  duration?: number;
  productsProcessed: number;
  productsAdded: number;
  productsUpdated: number;
  productsDeleted: number;
  errorMessage?: string;
  logFile?: string;
}

interface CWRMetrics {
  totalVendors: number;
  activeConnections: number;
  totalProducts: number;
  successfulSyncs: number;
  failedSyncs: number;
  averageSyncTime: number;
  lastSyncTime: string;
  syncSuccessRate: number;
}

const CWRVendorPage: React.FC = () => {
  const [connections, setConnections] = useState<CWRConnection[]>([]);
  const [productCatalogs, setProductCatalogs] = useState<ProductCatalog[]>([]);
  const [productMappings, setProductMappings] = useState<VendorProductMapping[]>([]);
  const [syncHistory, setSyncHistory] = useState<SyncHistory[]>([]);
  const [metrics, setMetrics] = useState<CWRMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedConnection, setSelectedConnection] = useState<CWRConnection | null>(null);

  // Mock data - replace with API calls
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock CWR connections data
      const mockConnections: CWRConnection[] = [
        {
          id: '1',
          name: 'CWR Main Server',
          host: 'sftp.cwr.com',
          port: 22,
          username: 'vault_user',
          status: 'connected',
          lastConnected: '2025-01-14T10:30:00Z',
          lastSync: '2025-01-14T09:00:00Z',
          syncFrequency: 'daily',
          autoSync: true,
          sftpKeyPath: '/keys/cwr_private_key'
        },
        {
          id: '2',
          name: 'CWR Backup Server',
          host: 'backup.cwr.com',
          port: 22,
          username: 'vault_backup',
          status: 'disconnected',
          lastConnected: '2025-01-13T15:00:00Z',
          lastSync: '2025-01-13T14:00:00Z',
          syncFrequency: 'weekly',
          autoSync: false
        },
        {
          id: '3',
          name: 'CWR Test Server',
          host: 'test.cwr.com',
          port: 22,
          username: 'vault_test',
          status: 'testing',
          lastConnected: '2025-01-14T11:00:00Z',
          lastSync: '2025-01-14T10:30:00Z',
          syncFrequency: 'manual',
          autoSync: false
        }
      ];

      // Mock product catalogs data
      const mockProductCatalogs: ProductCatalog[] = [
        {
          id: '1',
          vendorId: 'cwr-1',
          vendorName: 'CWR Main Server',
          totalProducts: 15420,
          lastSync: '2025-01-14T09:00:00Z',
          syncStatus: 'success',
          newProducts: 45,
          updatedProducts: 123,
          deletedProducts: 12,
          syncDuration: 180
        },
        {
          id: '2',
          vendorId: 'cwr-2',
          vendorName: 'CWR Backup Server',
          totalProducts: 15200,
          lastSync: '2025-01-13T14:00:00Z',
          syncStatus: 'failed',
          newProducts: 0,
          updatedProducts: 0,
          deletedProducts: 0,
          syncDuration: 0,
          errorMessage: 'Connection timeout'
        },
        {
          id: '3',
          vendorId: 'cwr-3',
          vendorName: 'CWR Test Server',
          totalProducts: 500,
          lastSync: '2025-01-14T10:30:00Z',
          syncStatus: 'in_progress',
          newProducts: 0,
          updatedProducts: 0,
          deletedProducts: 0,
          syncDuration: 45
        }
      ];

      // Mock product mappings data
      const mockProductMappings: VendorProductMapping[] = [
        {
          id: '1',
          cwrSku: 'CWR-001-ABC',
          cwrProductName: 'Dell Latitude 5520 Laptop',
          internalSku: 'DELL-5520-001',
          internalProductName: 'Dell Latitude 5520 Laptop',
          mappingStatus: 'mapped',
          lastUpdated: '2025-01-14T09:00:00Z',
          confidence: 0.95
        },
        {
          id: '2',
          cwrSku: 'CWR-002-DEF',
          cwrProductName: 'HP EliteBook 840 G8',
          internalSku: '',
          internalProductName: '',
          mappingStatus: 'unmapped',
          lastUpdated: '2025-01-14T09:00:00Z',
          confidence: 0.0,
          suggestedMapping: 'HP-840G8-001'
        },
        {
          id: '3',
          cwrSku: 'CWR-003-GHI',
          cwrProductName: 'Lenovo ThinkPad X1 Carbon',
          internalSku: 'LEN-X1C-001',
          internalProductName: 'Lenovo ThinkPad X1 Carbon',
          mappingStatus: 'conflict',
          lastUpdated: '2025-01-14T09:00:00Z',
          confidence: 0.75
        }
      ];

      // Mock sync history data
      const mockSyncHistory: SyncHistory[] = [
        {
          id: '1',
          vendorId: 'cwr-1',
          vendorName: 'CWR Main Server',
          syncType: 'incremental',
          status: 'success',
          startTime: '2025-01-14T09:00:00Z',
          endTime: '2025-01-14T09:03:00Z',
          duration: 180,
          productsProcessed: 15420,
          productsAdded: 45,
          productsUpdated: 123,
          productsDeleted: 12
        },
        {
          id: '2',
          vendorId: 'cwr-2',
          vendorName: 'CWR Backup Server',
          syncType: 'full',
          status: 'failed',
          startTime: '2025-01-13T14:00:00Z',
          endTime: '2025-01-13T14:00:30Z',
          duration: 30,
          productsProcessed: 0,
          productsAdded: 0,
          productsUpdated: 0,
          productsDeleted: 0,
          errorMessage: 'Connection timeout after 30 seconds'
        },
        {
          id: '3',
          vendorId: 'cwr-1',
          vendorName: 'CWR Main Server',
          syncType: 'full',
          status: 'success',
          startTime: '2025-01-13T09:00:00Z',
          endTime: '2025-01-13T09:15:00Z',
          duration: 900,
          productsProcessed: 15380,
          productsAdded: 120,
          productsUpdated: 450,
          productsDeleted: 25
        }
      ];

      // Mock metrics data
      const mockMetrics: CWRMetrics = {
        totalVendors: 3,
        activeConnections: 2,
        totalProducts: 31120,
        successfulSyncs: 45,
        failedSyncs: 3,
        averageSyncTime: 420,
        lastSyncTime: '2025-01-14T09:00:00Z',
        syncSuccessRate: 93.8
      };

      setConnections(mockConnections);
      setProductCatalogs(mockProductCatalogs);
      setProductMappings(mockProductMappings);
      setSyncHistory(mockSyncHistory);
      setMetrics(mockMetrics);
      setLoading(false);
    };

    fetchData();
  }, []);

  const getConnectionStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'disconnected': return 'text-gray-600 bg-gray-100';
      case 'error': return 'text-red-600 bg-red-100';
      case 'testing': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConnectionStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <Wifi className="h-4 w-4" />;
      case 'disconnected': return <WifiOff className="h-4 w-4" />;
      case 'error': return <AlertTriangle className="h-4 w-4" />;
      case 'testing': return <TestTube className="h-4 w-4" />;
      default: return <WifiOff className="h-4 w-4" />;
    }
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getMappingStatusColor = (status: string) => {
    switch (status) {
      case 'mapped': return 'text-green-600 bg-green-100';
      case 'unmapped': return 'text-yellow-600 bg-yellow-100';
      case 'conflict': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const testConnection = (connectionId: string) => {
    // Mock connection testing
    console.log(`Testing connection ${connectionId}`);
    // In real implementation, this would call the API to test SFTP connection
  };

  const startSync = (vendorId: string) => {
    // Mock sync start
    console.log(`Starting sync for vendor ${vendorId}`);
    // In real implementation, this would call the API to start sync
  };

  const mapProduct = (mappingId: string, internalSku: string) => {
    // Mock product mapping
    console.log(`Mapping product ${mappingId} to ${internalSku}`);
    // In real implementation, this would call the API to map products
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading CWR Vendor Integration...</h2>
          <p className="text-gray-600">Fetching connection and sync data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CWR Vendor Integration</h1>
          <p className="text-gray-600">Manage SFTP connections, product catalog sync, and vendor mappings</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Connection
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Connections</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activeConnections}/{metrics.totalVendors}</p>
              </div>
              <div className="p-3 rounded-full bg-green-500">
                <Wifi className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">SFTP connections</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.totalProducts.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-500">
                <Database className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Synced from CWR</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sync Success Rate</p>
                <p className="text-2xl font-bold text-green-600">{metrics.syncSuccessRate}%</p>
              </div>
              <div className="p-3 rounded-full bg-green-500">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">{metrics.successfulSyncs} successful, {metrics.failedSyncs} failed</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Sync Time</p>
                <p className="text-2xl font-bold text-purple-600">{Math.round(metrics.averageSyncTime / 60)}m</p>
              </div>
              <div className="p-3 rounded-full bg-purple-500">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Last sync: {new Date(metrics.lastSyncTime).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'connections', name: 'SFTP Connections', icon: Server },
              { id: 'catalogs', name: 'Product Catalogs', icon: Database },
              { id: 'mappings', name: 'Product Mappings', icon: MapPin },
              { id: 'history', name: 'Sync History', icon: Calendar }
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
                {/* Connection Status */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Connection Status</h3>
                  <div className="space-y-3">
                    {connections.map((connection) => (
                      <div key={connection.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div className="flex items-center space-x-3">
                          {getConnectionStatusIcon(connection.status)}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{connection.name}</p>
                            <p className="text-xs text-gray-500">{connection.host}:{connection.port}</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConnectionStatusColor(connection.status)}`}>
                          {connection.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Sync Activity */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Sync Activity</h3>
                  <div className="space-y-3">
                    {syncHistory.slice(0, 3).map((sync) => (
                      <div key={sync.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{sync.vendorName}</p>
                          <p className="text-xs text-gray-500">
                            {sync.productsProcessed} products • {sync.duration ? `${Math.round(sync.duration / 60)}m` : 'N/A'}
                          </p>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSyncStatusColor(sync.status)}`}>
                          {sync.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SFTP Connections Tab */}
          {activeTab === 'connections' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">SFTP Connections</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  New Connection
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Connection
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Host
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Connected
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sync Frequency
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {connections.map((connection) => (
                      <tr key={connection.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{connection.name}</div>
                          <div className="text-sm text-gray-500">{connection.username}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {connection.host}:{connection.port}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConnectionStatusColor(connection.status)}`}>
                            {getConnectionStatusIcon(connection.status)}
                            <span className="ml-1">{connection.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(connection.lastConnected).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 capitalize">{connection.syncFrequency}</div>
                          <div className="text-sm text-gray-500">
                            {connection.autoSync ? 'Auto sync enabled' : 'Manual sync only'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => testConnection(connection.id)}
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

          {/* Product Catalogs Tab */}
          {activeTab === 'catalogs' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Product Catalogs</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Success</option>
                    <option>In Progress</option>
                    <option>Failed</option>
                    <option>Pending</option>
                  </select>
                  <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Sync All
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Products
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Sync
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Changes
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {productCatalogs.map((catalog) => (
                      <tr key={catalog.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{catalog.vendorName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{catalog.totalProducts.toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{new Date(catalog.lastSync).toLocaleDateString()}</div>
                          <div className="text-sm text-gray-500">
                            {catalog.syncDuration ? `${Math.round(catalog.syncDuration / 60)}m` : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSyncStatusColor(catalog.syncStatus)}`}>
                            {catalog.syncStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            +{catalog.newProducts} / ~{catalog.updatedProducts} / -{catalog.deletedProducts}
                          </div>
                          <div className="text-xs text-gray-500">New / Updated / Deleted</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {catalog.syncStatus !== 'in_progress' && (
                            <button
                              onClick={() => startSync(catalog.vendorId)}
                              className="text-indigo-600 hover:text-indigo-900 mr-3"
                            >
                              Sync
                            </button>
                          )}
                          <button className="text-gray-600 hover:text-gray-900">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Product Mappings Tab */}
          {activeTab === 'mappings' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Product Mappings</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Mapped</option>
                    <option>Unmapped</option>
                    <option>Conflict</option>
                    <option>Pending</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CWR Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Internal Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Confidence
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Updated
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {productMappings.map((mapping) => (
                      <tr key={mapping.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{mapping.cwrSku}</div>
                          <div className="text-sm text-gray-500">{mapping.cwrProductName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {mapping.internalSku || 'Not mapped'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {mapping.internalProductName || 'No internal product'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMappingStatusColor(mapping.mappingStatus)}`}>
                            {mapping.mappingStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className="bg-indigo-600 h-2 rounded-full" 
                                style={{ width: `${mapping.confidence * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {(mapping.confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(mapping.lastUpdated).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {mapping.mappingStatus === 'unmapped' && mapping.suggestedMapping && (
                            <button
                              onClick={() => mapProduct(mapping.id, mapping.suggestedMapping!)}
                              className="text-green-600 hover:text-green-900 mr-3"
                            >
                              Map
                            </button>
                          )}
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                          <button className="text-gray-600 hover:text-gray-900">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sync History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Sync History</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Success</option>
                    <option>Failed</option>
                    <option>In Progress</option>
                    <option>Cancelled</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search history..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sync Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Start Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Products
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {syncHistory.map((sync) => (
                      <tr key={sync.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{sync.vendorName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="capitalize text-sm text-gray-900">{sync.syncType}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSyncStatusColor(sync.status)}`}>
                            {sync.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(sync.startTime).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {sync.duration ? `${Math.round(sync.duration / 60)}m` : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{sync.productsProcessed.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">
                            +{sync.productsAdded} / ~{sync.productsUpdated} / -{sync.productsDeleted}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          {sync.logFile && (
                            <button className="text-gray-600 hover:text-gray-900">Logs</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CWRVendorPage; 