import React, { useState, useEffect } from 'react';
import { 
  Warehouse, 
  Package, 
  MapPin, 
  CheckCircle, 
  Settings,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Box,
  Activity,
  Download
} from 'lucide-react';

interface WarehouseLocation {
  id: string;
  name: string;
  type: 'shelf' | 'bin' | 'pallet' | 'floor';
  aisle: string;
  row: string;
  level: string;
  capacity: number;
  currentOccupancy: number;
  status: 'active' | 'inactive' | 'maintenance';
  lastUpdated: string;
}

interface PickTask {
  id: string;
  orderNumber: string;
  customerName: string;
  items: PickItem[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo?: string;
  estimatedTime: number;
  actualTime?: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface PickItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  location: string;
  picked: boolean;
  pickedAt?: string;
  pickedBy?: string;
}

interface PackTask {
  id: string;
  orderNumber: string;
  customerName: string;
  items: PackItem[];
  status: 'pending' | 'in_progress' | 'completed';
  assignedTo?: string;
  estimatedTime: number;
  actualTime?: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  packageWeight?: number;
  packageDimensions?: string;
}

interface PackItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  packed: boolean;
  packedAt?: string;
  packedBy?: string;
}

interface WarehouseMetrics {
  totalLocations: number;
  activeLocations: number;
  utilizationRate: number;
  pendingPicks: number;
  pendingPacks: number;
  averagePickTime: number;
  averagePackTime: number;
  dailyThroughput: number;
  accuracyRate: number;
}

const WarehouseManagementPage: React.FC = () => {
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [pickTasks, setPickTasks] = useState<PickTask[]>([]);
  const [packTasks, setPackTasks] = useState<PackTask[]>([]);
  const [metrics, setMetrics] = useState<WarehouseMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedLocation, setSelectedLocation] = useState<WarehouseLocation | null>(null);

  // Mock data - replace with API calls
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock warehouse locations data
      const mockLocations: WarehouseLocation[] = [
        {
          id: '1',
          name: 'A1-B2-C3',
          type: 'shelf',
          aisle: 'A1',
          row: 'B2',
          level: 'C3',
          capacity: 100,
          currentOccupancy: 75,
          status: 'active',
          lastUpdated: '2025-01-14T10:30:00Z'
        },
        {
          id: '2',
          name: 'A1-B2-C4',
          type: 'shelf',
          aisle: 'A1',
          row: 'B2',
          level: 'C4',
          capacity: 100,
          currentOccupancy: 45,
          status: 'active',
          lastUpdated: '2025-01-14T10:30:00Z'
        },
        {
          id: '3',
          name: 'A2-B1-C1',
          type: 'bin',
          aisle: 'A2',
          row: 'B1',
          level: 'C1',
          capacity: 50,
          currentOccupancy: 50,
          status: 'active',
          lastUpdated: '2025-01-14T10:30:00Z'
        },
        {
          id: '4',
          name: 'A3-B1-F1',
          type: 'floor',
          aisle: 'A3',
          row: 'B1',
          level: 'F1',
          capacity: 200,
          currentOccupancy: 120,
          status: 'active',
          lastUpdated: '2025-01-14T10:30:00Z'
        }
      ];

      // Mock pick tasks data
      const mockPickTasks: PickTask[] = [
        {
          id: '1',
          orderNumber: 'ORD-2025-001',
          customerName: 'John Smith',
          items: [
            {
              id: '1',
              productName: 'Dell Latitude 5520 Laptop',
              sku: 'DELL-5520-001',
              quantity: 1,
              location: 'A1-B2-C3',
              picked: true,
              pickedAt: '2025-01-14T10:15:00Z',
              pickedBy: 'Sarah Johnson'
            }
          ],
          priority: 'high',
          status: 'completed',
          assignedTo: 'Sarah Johnson',
          estimatedTime: 15,
          actualTime: 12,
          createdAt: '2025-01-14T10:00:00Z',
          startedAt: '2025-01-14T10:03:00Z',
          completedAt: '2025-01-14T10:15:00Z'
        },
        {
          id: '2',
          orderNumber: 'ORD-2025-002',
          customerName: 'Sarah Johnson',
          items: [
            {
              id: '2',
              productName: 'HP EliteBook 840 G8',
              sku: 'HP-840G8-001',
              quantity: 2,
              location: 'A1-B2-C4',
              picked: false
            }
          ],
          priority: 'medium',
          status: 'assigned',
          assignedTo: 'Mike Davis',
          estimatedTime: 20,
          createdAt: '2025-01-14T10:30:00Z'
        }
      ];

      // Mock pack tasks data
      const mockPackTasks: PackTask[] = [
        {
          id: '1',
          orderNumber: 'ORD-2025-001',
          customerName: 'John Smith',
          items: [
            {
              id: '1',
              productName: 'Dell Latitude 5520 Laptop',
              sku: 'DELL-5520-001',
              quantity: 1,
              packed: true,
              packedAt: '2025-01-14T10:20:00Z',
              packedBy: 'Sarah Johnson'
            }
          ],
          status: 'completed',
          assignedTo: 'Sarah Johnson',
          estimatedTime: 10,
          actualTime: 8,
          createdAt: '2025-01-14T10:15:00Z',
          startedAt: '2025-01-14T10:17:00Z',
          completedAt: '2025-01-14T10:25:00Z',
          packageWeight: 3.5,
          packageDimensions: '14" x 9" x 0.8"'
        },
        {
          id: '2',
          orderNumber: 'ORD-2025-002',
          customerName: 'Sarah Johnson',
          items: [
            {
              id: '2',
              productName: 'HP EliteBook 840 G8',
              sku: 'HP-840G8-001',
              quantity: 2,
              packed: false
            }
          ],
          status: 'pending',
          estimatedTime: 15,
          createdAt: '2025-01-14T10:30:00Z'
        }
      ];

      // Mock warehouse metrics data
      const mockMetrics: WarehouseMetrics = {
        totalLocations: 150,
        activeLocations: 142,
        utilizationRate: 78.5,
        pendingPicks: 8,
        pendingPacks: 5,
        averagePickTime: 12.5,
        averagePackTime: 8.2,
        dailyThroughput: 156,
        accuracyRate: 99.2
      };

      setLocations(mockLocations);
      setPickTasks(mockPickTasks);
      setPackTasks(mockPackTasks);
      setMetrics(mockMetrics);
      setLoading(false);
    };

    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-gray-600 bg-gray-100';
      case 'maintenance': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'assigned': return 'text-blue-600 bg-blue-100';
      case 'in_progress': return 'text-purple-600 bg-purple-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return 'text-red-600';
    if (utilization >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Loading Warehouse Management...</h2>
          <p className="text-gray-600">Fetching warehouse data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Warehouse Management</h1>
          <p className="text-gray-600">Manage warehouse locations, pick and pack workflows, and performance metrics</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            <Settings className="h-4 w-4 mr-2" />
            Configure WMS
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Warehouse Utilization</p>
                <p className={`text-2xl font-bold ${getUtilizationColor(metrics.utilizationRate)}`}>
                  {metrics.utilizationRate}%
                </p>
              </div>
              <div className="p-3 rounded-full bg-blue-500">
                <Warehouse className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">{metrics.activeLocations}/{metrics.totalLocations} locations active</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Picks</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.pendingPicks}</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-500">
                <Package className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Awaiting assignment</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Packs</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.pendingPacks}</p>
              </div>
              <div className="p-3 rounded-full bg-purple-500">
                <Box className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Ready for packing</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Daily Throughput</p>
                <p className="text-2xl font-bold text-green-600">{metrics.dailyThroughput}</p>
              </div>
              <div className="p-3 rounded-full bg-green-500">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">Orders processed today</span>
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
              { id: 'locations', name: 'Location Management', icon: MapPin },
              { id: 'picking', name: 'Pick Tasks', icon: Package },
              { id: 'packing', name: 'Pack Tasks', icon: Box },
              { id: 'performance', name: 'Performance', icon: Activity }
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
                {/* Performance Metrics */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Metrics</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Average Pick Time</span>
                      <span className="text-sm font-medium text-gray-900">{metrics?.averagePickTime} minutes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Average Pack Time</span>
                      <span className="text-sm font-medium text-gray-900">{metrics?.averagePackTime} minutes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Accuracy Rate</span>
                      <span className="text-sm font-medium text-green-600">{metrics?.accuracyRate}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Active Workers</span>
                      <span className="text-sm font-medium text-gray-900">12</span>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full text-green-600 bg-green-100">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Pick task completed</p>
                        <p className="text-xs text-gray-500">ORD-2025-001 by Sarah Johnson</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full text-blue-600 bg-blue-100">
                        <Package className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">New pick task assigned</p>
                        <p className="text-xs text-gray-500">ORD-2025-002 to Mike Davis</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full text-purple-600 bg-purple-100">
                        <Box className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Pack task started</p>
                        <p className="text-xs text-gray-500">ORD-2025-001 by Sarah Johnson</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Location Management Tab */}
          {activeTab === 'locations' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Warehouse Locations</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Types</option>
                    <option>Shelf</option>
                    <option>Bin</option>
                    <option>Pallet</option>
                    <option>Floor</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search locations..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Capacity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Occupancy
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilization
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Updated
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {locations.map((location) => (
                      <tr key={location.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{location.name}</div>
                          <div className="text-sm text-gray-500">{location.aisle}-{location.row}-{location.level}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="capitalize text-sm text-gray-900">{location.type}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {location.capacity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {location.currentOccupancy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className={`h-2 rounded-full ${getUtilizationColor((location.currentOccupancy / location.capacity) * 100)}`}
                                style={{ width: `${(location.currentOccupancy / location.capacity) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {((location.currentOccupancy / location.capacity) * 100).toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(location.status)}`}>
                            {location.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(location.lastUpdated).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pick Tasks Tab */}
          {activeTab === 'picking' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Pick Tasks</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Pending</option>
                    <option>Assigned</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Task
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Items
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Assigned To
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pickTasks.map((task) => (
                      <tr key={task.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">#{task.id}</div>
                          <div className="text-sm text-gray-500">{task.items.length} items</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{task.orderNumber}</div>
                          <div className="text-sm text-gray-500">{task.customerName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {task.items.map(item => item.productName).join(', ')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTaskStatusColor(task.status)}`}>
                            {task.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {task.assignedTo || 'Unassigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {task.actualTime ? `${task.actualTime}min` : `${task.estimatedTime}min`}
                          </div>
                          {task.actualTime && (
                            <div className="text-xs text-gray-500">
                              Est: {task.estimatedTime}min
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          {task.status === 'pending' && (
                            <button className="text-green-600 hover:text-green-900">Assign</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pack Tasks Tab */}
          {activeTab === 'packing' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Pack Tasks</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>All Status</option>
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Task
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Items
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Assigned To
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Package Info
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {packTasks.map((task) => (
                      <tr key={task.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">#{task.id}</div>
                          <div className="text-sm text-gray-500">{task.items.length} items</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{task.orderNumber}</div>
                          <div className="text-sm text-gray-500">{task.customerName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {task.items.map(item => item.productName).join(', ')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTaskStatusColor(task.status)}`}>
                            {task.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {task.assignedTo || 'Unassigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {task.actualTime ? `${task.actualTime}min` : `${task.estimatedTime}min`}
                          </div>
                          {task.actualTime && (
                            <div className="text-xs text-gray-500">
                              Est: {task.estimatedTime}min
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {task.packageWeight && (
                            <div className="text-sm text-gray-900">{task.packageWeight} lbs</div>
                          )}
                          {task.packageDimensions && (
                            <div className="text-xs text-gray-500">{task.packageDimensions}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                          {task.status === 'pending' && (
                            <button className="text-green-600 hover:text-green-900">Start</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Performance Tab */}
          {activeTab === 'performance' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Performance Analytics</h3>
                <div className="flex space-x-2">
                  <select className="border border-gray-300 rounded-md px-3 py-1 text-sm">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                  </select>
                  <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                    <Download className="h-4 w-4 mr-2" />
                    Export Report
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Worker Performance</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Sarah Johnson</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">24 tasks</span>
                        <span className="text-sm text-green-600">+15%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Mike Davis</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">18 tasks</span>
                        <span className="text-sm text-green-600">+8%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">John Wilson</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">22 tasks</span>
                        <span className="text-sm text-red-600">-3%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Efficiency Metrics</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pick Accuracy</span>
                      <span className="text-sm font-medium text-green-600">99.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pack Accuracy</span>
                      <span className="text-sm font-medium text-green-600">98.7%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">On-Time Performance</span>
                      <span className="text-sm font-medium text-green-600">96.5%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Worker Utilization</span>
                      <span className="text-sm font-medium text-yellow-600">87.3%</span>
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

export default WarehouseManagementPage; 