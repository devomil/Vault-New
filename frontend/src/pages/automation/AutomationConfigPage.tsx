import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  RefreshCw, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Shield,
  Bell,
  Calendar,
  Zap,
  Database,
  Globe,
  Package,
  DollarSign,
  ToggleLeft,
  ToggleRight,
  Edit,
  Save,
  Plus,
  Trash2,
  Eye,
  BarChart3
} from 'lucide-react';

interface VendorSyncConfig {
  id: string;
  vendorId: string;
  vendorName: string;
  enabled: boolean;
  frequency: 'hourly' | 'daily' | 'weekly' | 'manual';
  schedule: string;
  lastSync: string;
  nextSync: string;
  autoRetry: boolean;
  retryAttempts: number;
  retryDelay: number;
}

interface MarketplaceMonitoring {
  id: string;
  marketplace: string;
  enabled: boolean;
  monitoringType: 'price' | 'inventory' | 'competition' | 'all';
  frequency: 'realtime' | 'hourly' | 'daily';
  priceThreshold: number;
  inventoryThreshold: number;
  alertOnViolation: boolean;
  autoAdjust: boolean;
}

interface AutomatedListing {
  id: string;
  marketplace: string;
  enabled: boolean;
  listingType: 'new_products' | 'price_updates' | 'inventory_updates' | 'all';
  autoPublish: boolean;
  approvalRequired: boolean;
  priceMarkup: number;
  inventoryBuffer: number;
  categoryMapping: boolean;
}

interface PriceProtectionConfig {
  id: string;
  name: string;
  enabled: boolean;
  protectionType: 'map' | 'msrp' | 'minimum_margin' | 'competitor_based';
  threshold: number;
  action: 'adjust_price' | 'pause_listing' | 'send_alert' | 'all';
  competitors: string[];
  monitoringFrequency: 'hourly' | 'daily' | 'weekly';
  autoEnforcement: boolean;
}

interface NotificationSetting {
  id: string;
  type: 'email' | 'sms' | 'push' | 'webhook';
  event: 'sync_complete' | 'price_violation' | 'low_inventory' | 'error' | 'all';
  enabled: boolean;
  recipients: string[];
  schedule: string;
  template: string;
}

const AutomationConfigPage: React.FC = () => {
  const [vendorSyncs, setVendorSyncs] = useState<VendorSyncConfig[]>([]);
  const [marketplaceMonitoring, setMarketplaceMonitoring] = useState<MarketplaceMonitoring[]>([]);
  const [automatedListings, setAutomatedListings] = useState<AutomatedListing[]>([]);
  const [priceProtection, setPriceProtection] = useState<PriceProtectionConfig[]>([]);
  const [notifications, setNotifications] = useState<NotificationSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      const mockVendorSyncs: VendorSyncConfig[] = [
        {
          id: '1',
          vendorId: 'ingram',
          vendorName: 'Ingram Micro',
          enabled: true,
          frequency: 'daily',
          schedule: '09:00',
          lastSync: '2025-01-14T09:00:00Z',
          nextSync: '2025-01-15T09:00:00Z',
          autoRetry: true,
          retryAttempts: 3,
          retryDelay: 300
        },
        {
          id: '2',
          vendorId: 'techdata',
          vendorName: 'Tech Data',
          enabled: true,
          frequency: 'daily',
          schedule: '10:00',
          lastSync: '2025-01-14T10:00:00Z',
          nextSync: '2025-01-15T10:00:00Z',
          autoRetry: true,
          retryAttempts: 3,
          retryDelay: 300
        }
      ];

      const mockMarketplaceMonitoring: MarketplaceMonitoring[] = [
        {
          id: '1',
          marketplace: 'Amazon',
          enabled: true,
          monitoringType: 'all',
          frequency: 'hourly',
          priceThreshold: 5,
          inventoryThreshold: 10,
          alertOnViolation: true,
          autoAdjust: true
        },
        {
          id: '2',
          marketplace: 'Walmart',
          enabled: true,
          monitoringType: 'price',
          frequency: 'daily',
          priceThreshold: 3,
          inventoryThreshold: 5,
          alertOnViolation: true,
          autoAdjust: false
        }
      ];

      setVendorSyncs(mockVendorSyncs);
      setMarketplaceMonitoring(mockMarketplaceMonitoring);
      setLoading(false);
    };

    fetchData();
  }, []);

  const toggleSetting = (type: string, id: string) => {
    console.log(`Toggling ${type} setting ${id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading Automation Configuration...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automation Configuration</h1>
          <p className="text-gray-600">Configure automated workflows, monitoring, and notifications</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <Save className="h-4 w-4 mr-2" />
            Save All
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Zap className="h-4 w-4 mr-2" />
            Test Automation
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Syncs</p>
              <p className="text-2xl font-bold text-green-600">
                {vendorSyncs.filter(s => s.enabled).length}/{vendorSyncs.length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-green-500">
              <RefreshCw className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Marketplace Monitoring</p>
              <p className="text-2xl font-bold text-blue-600">
                {marketplaceMonitoring.filter(m => m.enabled).length}/{marketplaceMonitoring.length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-blue-500">
              <Globe className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Price Protection</p>
              <p className="text-2xl font-bold text-purple-600">
                {priceProtection.filter(p => p.enabled).length}/{priceProtection.length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <Shield className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Notifications</p>
              <p className="text-2xl font-bold text-indigo-600">
                {notifications.filter(n => n.enabled).length}/{notifications.length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-indigo-500">
              <Bell className="h-6 w-6 text-white" />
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
              { id: 'vendor-sync', name: 'Vendor Sync', icon: RefreshCw },
              { id: 'marketplace', name: 'Marketplace Monitoring', icon: Globe },
              { id: 'listing', name: 'Automated Listing', icon: Package },
              { id: 'price-protection', name: 'Price Protection', icon: Shield },
              { id: 'notifications', name: 'Notifications', icon: Bell }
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
                {/* Vendor Sync Status */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Vendor Sync Status</h3>
                  <div className="space-y-3">
                    {vendorSyncs.map((sync) => (
                      <div key={sync.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{sync.vendorName}</p>
                          <p className="text-xs text-gray-500">
                            {sync.frequency} sync • Next: {new Date(sync.nextSync).toLocaleTimeString()}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleSetting('vendor-sync', sync.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            sync.enabled ? 'bg-indigo-600' : 'bg-gray-200'
                          }`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            sync.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Marketplace Monitoring Status */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Marketplace Monitoring</h3>
                  <div className="space-y-3">
                    {marketplaceMonitoring.map((monitoring) => (
                      <div key={monitoring.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{monitoring.marketplace}</p>
                          <p className="text-xs text-gray-500">
                            {monitoring.monitoringType} • {monitoring.frequency}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleSetting('marketplace', monitoring.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            monitoring.enabled ? 'bg-indigo-600' : 'bg-gray-200'
                          }`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            monitoring.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Vendor Sync Tab */}
          {activeTab === 'vendor-sync' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Vendor Sync Configuration</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Sync Rule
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
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Frequency
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Schedule
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Sync
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {vendorSyncs.map((sync) => (
                      <tr key={sync.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{sync.vendorName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => toggleSetting('vendor-sync', sync.id)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              sync.enabled ? 'bg-indigo-600' : 'bg-gray-200'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              sync.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="capitalize text-sm text-gray-900">{sync.frequency}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {sync.schedule}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(sync.lastSync).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                          <button className="text-gray-600 hover:text-gray-900">Test</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Marketplace Monitoring Tab */}
          {activeTab === 'marketplace' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Marketplace Monitoring</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Monitoring Rule
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {marketplaceMonitoring.map((monitoring) => (
                  <div key={monitoring.id} className="bg-white p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900">{monitoring.marketplace}</h4>
                      <button
                        onClick={() => toggleSetting('marketplace', monitoring.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          monitoring.enabled ? 'bg-indigo-600' : 'bg-gray-200'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          monitoring.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>Type: {monitoring.monitoringType}</div>
                      <div>Frequency: {monitoring.frequency}</div>
                      <div>Price Threshold: {monitoring.priceThreshold}%</div>
                      <div>Auto Adjust: {monitoring.autoAdjust ? 'Yes' : 'No'}</div>
                    </div>
                    <div className="mt-3">
                      <button className="text-sm text-indigo-600 hover:text-indigo-900">Configure</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Other tabs would follow similar patterns */}
          {activeTab === 'listing' && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Automated Listing Configuration</h3>
              <p className="text-gray-600">Configure automated product listing rules and settings</p>
            </div>
          )}

          {activeTab === 'price-protection' && (
            <div className="text-center py-12">
              <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Price Protection Configuration</h3>
              <p className="text-gray-600">Set up price protection rules and enforcement policies</p>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Notification Settings</h3>
              <p className="text-gray-600">Configure notification preferences and alert rules</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutomationConfigPage; 