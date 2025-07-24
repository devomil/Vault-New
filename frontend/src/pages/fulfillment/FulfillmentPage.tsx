import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Package, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Settings,
  RefreshCw,
  Download,
  Search,
  BarChart3,
  DollarSign,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react';

interface ShippingCarrier {
  id: string;
  name: string;
  type: 'ground' | 'express' | 'overnight' | 'international';
  status: 'active' | 'inactive';
  baseRate: number;
  weightLimit: number;
  deliveryTime: string;
  trackingUrl: string;
  lastUpdated: string;
}

interface FulfillmentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: FulfillmentItem[];
  totalWeight: number;
  carrier: string;
  service: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'returned';
  trackingNumber?: string;
  labelGenerated: boolean;
  createdAt: string;
  estimatedDelivery: string;
  actualDelivery?: string;
}

interface FulfillmentItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  weight: number;
  dimensions: string;
}

interface FulfillmentMetrics {
  totalOrders: number;
  shippedToday: number;
  pendingFulfillment: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  totalShippingCost: number;
  averageOrderValue: number;
}

const FulfillmentPage: React.FC = () => {
  const [carriers, setCarriers] = useState<ShippingCarrier[]>([]);
  const [orders, setOrders] = useState<FulfillmentOrder[]>([]);
  const [metrics, setMetrics] = useState<FulfillmentMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedOrder, setSelectedOrder] = useState<FulfillmentOrder | null>(null);

  // Mock data - replace with API calls
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock carriers data
      const mockCarriers: ShippingCarrier[] = [
        {
          id: '1',
          name: 'FedEx Ground',
          type: 'ground',
          status: 'active',
          baseRate: 12.99,
          weightLimit: 150,
          deliveryTime: '3-5 business days',
          trackingUrl: 'https://www.fedex.com/tracking?trknbr={tracking}',
          lastUpdated: '2025-01-14T10:30:00Z'
        },
        {
          id: '2',
          name: 'UPS 2nd Day Air',
          type: 'express',
          status: 'active',
          baseRate: 25.99,
          weightLimit: 150,
          deliveryTime: '2 business days',
          trackingUrl: 'https://www.ups.com/track?tracknum={tracking}',
          lastUpdated: '2025-01-14T10:30:00Z'
        },
        {
          id: '3',
          name: 'USPS Priority Mail',
          type: 'express',
          status: 'active',
          baseRate: 8.99,
          weightLimit: 70,
          deliveryTime: '2-3 business days',
          trackingUrl: 'https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking}',
          lastUpdated: '2025-01-14T10:30:00Z'
        },
        {
          id: '4',
          name: 'DHL Express',
          type: 'overnight',
          status: 'inactive',
          baseRate: 45.99,
          weightLimit: 150,
          deliveryTime: '1 business day',
          trackingUrl: 'https://www.dhl.com/en/express/tracking.html?AWB={tracking}',
          lastUpdated: '2025-01-14T10:30:00Z'
        }
      ];

      // Mock orders data
      const mockOrders: FulfillmentOrder[] = [
        {
          id: '1',
          orderNumber: 'ORD-2025-001',
          customerName: 'John Smith',
          customerEmail: 'john.smith@email.com',
          shippingAddress: '123 Main St, New York, NY 10001',
          items: [
            {
              id: '1',
              productName: 'Dell Latitude 5520 Laptop',
              sku: 'DELL-5520-001',
              quantity: 1,
              weight: 3.5,
              dimensions: '14" x 9" x 0.8"'
            }
          ],
          totalWeight: 3.5,
          carrier: 'FedEx Ground',
          service: 'Ground',
          status: 'shipped',
          trackingNumber: '794698123456',
          labelGenerated: true,
          createdAt: '2025-01-14T09:00:00Z',
          estimatedDelivery: '2025-01-17T17:00:00Z',
          actualDelivery: '2025-01-16T14:30:00Z'
        },
        {
          id: '2',
          orderNumber: 'ORD-2025-002',
          customerName: 'Sarah Johnson',
          customerEmail: 'sarah.johnson@email.com',
          shippingAddress: '456 Oak Ave, Los Angeles, CA 90210',
          items: [
            {
              id: '2',
              productName: 'HP EliteBook 840 G8',
              sku: 'HP-840G8-001',
              quantity: 2,
              weight: 3.2,
              dimensions: '13.3" x 8.9" x 0.7"'
            }
          ],
          totalWeight: 6.4,
          carrier: 'UPS 2nd Day Air',
          service: '2nd Day Air',
          status: 'processing',
          labelGenerated: false,
          createdAt: '2025-01-14T11:30:00Z',
          estimatedDelivery: '2025-01-16T17:00:00Z'
        },
        {
          id: '3',
          orderNumber: 'ORD-2025-003',
          customerName: 'Mike Davis',
          customerEmail: 'mike.davis@email.com',
          shippingAddress: '789 Pine St, Chicago, IL 60601',
          items: [
            {
              id: '3',
              productName: 'Lenovo ThinkPad X1 Carbon',
              sku: 'LEN-X1C-001',
              quantity: 1,
              weight: 2.8,
              dimensions: '14" x 9.1" x 0.6"'
            }
          ],
          totalWeight: 2.8,
          carrier: 'USPS Priority Mail',
          service: 'Priority Mail',
          status: 'pending',
          labelGenerated: false,
          createdAt: '2025-01-14T14:15:00Z',
          estimatedDelivery: '2025-01-17T17:00:00Z'
        }
      ];

      // Mock metrics data
      const mockMetrics: FulfillmentMetrics = {
        totalOrders: 156,
        shippedToday: 23,
        pendingFulfillment: 8,
        averageDeliveryTime: 2.8,
        onTimeDeliveryRate: 94.2,
        totalShippingCost: 2847.50,
        averageOrderValue: 1250.75
      };

      setCarriers(mockCarriers);
      setOrders(mockOrders);
      setMetrics(mockMetrics);
      setLoading(false);
    };

    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'processing': return 'text-blue-600 bg-blue-100';
      case 'shipped': return 'text-green-600 bg-green-100';
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'returned': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'processing': return <Package className="h-4 w-4" />;
      case 'shipped': return <Truck className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'returned': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const generateLabel = (orderId: string) => {
    // Mock label generation
    console.log(`Generating label for order ${orderId}`);
    // In real implementation, this would call the API to generate shipping label
  };

  const trackPackage = (trackingNumber: string, carrier: string) => {
    // Mock tracking - in real implementation, this would open carrier tracking page
    const carrierUrls: { [key: string]: string } = {
      'FedEx Ground': 'https://www.fedex.com/tracking?trknbr=',
      'UPS 2nd Day Air': 'https://www.ups.com/track?tracknum=',
      'USPS Priority Mail': 'https://tools.usps.com/go/TrackConfirmAction?tLabels='
    };
    
    const baseUrl = carrierUrls[carrier] || 'https://www.google.com/search?q=';
    window.open(`${baseUrl}${trackingNumber}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading Fulfillment Data...</h2>
          <p className="text-gray-600">Fetching orders and carrier information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fulfillment Management</h1>
          <p className="text-gray-600">Manage shipping carriers, generate labels, and track deliveries</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Settings className="h-4 w-4 mr-2" />
            Configure Carriers
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalOrders}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-500">
                <Package className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">{metrics.shippedToday} shipped today</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Fulfillment</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.pendingFulfillment}</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-500">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Awaiting processing</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">On-Time Delivery</p>
                <p className="text-2xl font-bold text-green-600">{metrics.onTimeDeliveryRate}%</p>
              </div>
              <div className="p-3 rounded-full bg-green-500">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Avg: {metrics.averageDeliveryTime} days</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Shipping Costs</p>
                <p className="text-2xl font-bold text-gray-900">${metrics.totalShippingCost.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-full bg-purple-500">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">This month</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Orders Overview', icon: Package },
              { id: 'carriers', name: 'Shipping Carriers', icon: Truck },
              { id: 'labels', name: 'Label Generation', icon: Download },
              { id: 'tracking', name: 'Package Tracking', icon: Search },
              { id: 'reports', name: 'Fulfillment Reports', icon: BarChart3 }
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
          {/* Orders Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Fulfillment Orders</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Pending</option>
                    <option>Processing</option>
                    <option>Shipped</option>
                    <option>Delivered</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search orders..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Items
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Carrier
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tracking
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{order.orderNumber}</div>
                          <div className="text-sm text-gray-500">{order.items.length} items</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                          <div className="text-sm text-gray-500">{order.customerEmail}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {order.items.map(item => item.productName).join(', ')}
                          </div>
                          <div className="text-sm text-gray-500">{order.totalWeight} lbs</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {order.carrier}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {getStatusIcon(order.status)}
                            <span className="ml-1 capitalize">{order.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {order.trackingNumber ? (
                            <button
                              onClick={() => trackPackage(order.trackingNumber!, order.carrier)}
                              className="text-indigo-600 hover:text-indigo-900 text-sm"
                            >
                              {order.trackingNumber}
                            </button>
                          ) : (
                            <span className="text-gray-400 text-sm">No tracking</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {!order.labelGenerated && (
                            <button
                              onClick={() => generateLabel(order.id)}
                              className="text-indigo-600 hover:text-indigo-900 mr-3"
                            >
                              Generate Label
                            </button>
                          )}
                          <button className="text-gray-600 hover:text-gray-900">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Shipping Carriers Tab */}
          {activeTab === 'carriers' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Shipping Carriers</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Truck className="h-4 w-4 mr-2" />
                  Add Carrier
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {carriers.map((carrier) => (
                  <div key={carrier.id} className="bg-gray-50 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-medium text-gray-900">{carrier.name}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        carrier.status === 'active' ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                      }`}>
                        {carrier.status}
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Service Type:</span>
                        <span className="text-sm font-medium text-gray-900 capitalize">{carrier.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Base Rate:</span>
                        <span className="text-sm font-medium text-gray-900">${carrier.baseRate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Weight Limit:</span>
                        <span className="text-sm font-medium text-gray-900">{carrier.weightLimit} lbs</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Delivery Time:</span>
                        <span className="text-sm font-medium text-gray-900">{carrier.deliveryTime}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex space-x-2">
                      <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </button>
                      <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                        Test Connection
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Label Generation Tab */}
          {activeTab === 'labels' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Shipping Label Generation</h3>
                <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                  <Download className="h-4 w-4 mr-2" />
                  Bulk Generate
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Pending Label Generation</h4>
                <div className="space-y-4">
                  {orders.filter(order => !order.labelGenerated).map((order) => (
                    <div key={order.id} className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="text-sm font-medium text-gray-900">{order.orderNumber}</h5>
                          <p className="text-sm text-gray-500">{order.customerName} - {order.shippingAddress}</p>
                          <p className="text-sm text-gray-500">{order.items.length} items, {order.totalWeight} lbs</p>
                        </div>
                        <div className="flex space-x-2">
                          <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                            <option>Select Carrier</option>
                            {carriers.filter(c => c.status === 'active').map(carrier => (
                              <option key={carrier.id} value={carrier.id}>{carrier.name}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => generateLabel(order.id)}
                            className="inline-flex items-center px-3 py-1 border border-transparent rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Generate
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Package Tracking Tab */}
          {activeTab === 'tracking' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Package Tracking</h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter tracking number..."
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                  />
                  <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                    <Search className="h-4 w-4 mr-2" />
                    Track
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {orders.filter(order => order.trackingNumber).map((order) => (
                  <div key={order.id} className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="text-sm font-medium text-gray-900">{order.orderNumber}</h5>
                        <p className="text-sm text-gray-500">{order.customerName}</p>
                        <p className="text-sm text-gray-500">Tracking: {order.trackingNumber}</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{order.carrier}</p>
                          <p className="text-sm text-gray-500">ETA: {new Date(order.estimatedDelivery).toLocaleDateString()}</p>
                        </div>
                        <button
                          onClick={() => trackPackage(order.trackingNumber!, order.carrier)}
                          className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                          <Search className="h-4 w-4 mr-1" />
                          Track
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fulfillment Reports Tab */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Fulfillment Reports</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                    <option>Custom range</option>
                  </select>
                  <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Carrier Performance</h4>
                  <div className="space-y-3">
                    {carriers.filter(c => c.status === 'active').map((carrier) => (
                      <div key={carrier.id} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{carrier.name}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900">85%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Delivery Performance</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">On-time deliveries</span>
                      <span className="text-sm font-medium text-green-600">94.2%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Average delivery time</span>
                      <span className="text-sm font-medium text-gray-900">2.8 days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Returns rate</span>
                      <span className="text-sm font-medium text-red-600">2.1%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FulfillmentPage; 