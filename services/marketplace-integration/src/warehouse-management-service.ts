import { prisma } from '@vault/shared-database';

class Logger {
  constructor(private context: string) {}
  
  error(message: string, data?: any) {
    console.error(`[${this.context}] ${message}`, data);
  }
  
  info(message: string, data?: any) {
    console.log(`[${this.context}] ${message}`, data);
  }
}

export interface WarehouseLocation {
  id: string;
  name: string;
  type: 'storage' | 'picking' | 'packing' | 'shipping' | 'receiving';
  zone: string;
  aisle: string;
  shelf: string;
  bin: string;
  capacity: number;
  currentOccupancy: number;
  status: 'active' | 'inactive' | 'maintenance';
}

export interface PickTask {
  id: string;
  orderId: string;
  items: Array<{
    sku: string;
    quantity: number;
    locationId: string;
    pickedQuantity?: number;
    status: 'pending' | 'picking' | 'picked' | 'packed';
  }>;
  assignedTo?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface PackTask {
  id: string;
  orderId: string;
  pickTaskId: string;
  items: Array<{
    sku: string;
    quantity: number;
    packedQuantity?: number;
    status: 'pending' | 'packing' | 'packed';
  }>;
  assignedTo?: string;
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface WarehouseSystem {
  id: string;
  name: string;
  type: 'wms' | 'erp' | 'custom';
  apiEndpoint: string;
  credentials: any;
  capabilities: string[];
}

export class WarehouseManagementService {
  private logger: Logger;
  private warehouseSystems: Map<string, WarehouseSystem> = new Map();

  constructor() {
    this.logger = new Logger('WarehouseManagementService');
    this.initializeWarehouseSystems();
  }

  /**
   * Initialize warehouse systems
   */
  private initializeWarehouseSystems(): void {
    // NetSuite WMS Integration
    this.warehouseSystems.set('netsuite', {
      id: 'netsuite',
      name: 'NetSuite WMS',
      type: 'wms',
      apiEndpoint: 'https://api.netsuite.com/rest/platform/v1',
      credentials: {
        accountId: process.env.NETSUITE_ACCOUNT_ID,
        consumerKey: process.env.NETSUITE_CONSUMER_KEY,
        consumerSecret: process.env.NETSUITE_CONSUMER_SECRET,
        tokenId: process.env.NETSUITE_TOKEN_ID,
        tokenSecret: process.env.NETSUITE_TOKEN_SECRET
      },
      capabilities: ['inventory_management', 'pick_pack', 'location_management', 'receiving']
    });

    // SAP WMS Integration
    this.warehouseSystems.set('sap', {
      id: 'sap',
      name: 'SAP Extended Warehouse Management',
      type: 'wms',
      apiEndpoint: 'https://api.sap.com/ewm',
      credentials: {
        clientId: process.env.SAP_CLIENT_ID,
        clientSecret: process.env.SAP_CLIENT_SECRET,
        username: process.env.SAP_USERNAME,
        password: process.env.SAP_PASSWORD
      },
      capabilities: ['inventory_management', 'pick_pack', 'location_management', 'receiving', 'cross_docking']
    });

    // Manhattan Associates WMS
    this.warehouseSystems.set('manhattan', {
      id: 'manhattan',
      name: 'Manhattan Associates WMS',
      type: 'wms',
      apiEndpoint: 'https://api.manh.com/wms',
      credentials: {
        apiKey: process.env.MANHATTAN_API_KEY,
        username: process.env.MANHATTAN_USERNAME,
        password: process.env.MANHATTAN_PASSWORD
      },
      capabilities: ['inventory_management', 'pick_pack', 'location_management', 'receiving', 'wave_planning']
    });

    // Custom WMS Integration
    this.warehouseSystems.set('custom', {
      id: 'custom',
      name: 'Custom Warehouse System',
      type: 'custom',
      apiEndpoint: process.env.CUSTOM_WMS_ENDPOINT || '',
      credentials: {
        apiKey: process.env.CUSTOM_WMS_API_KEY,
        username: process.env.CUSTOM_WMS_USERNAME,
        password: process.env.CUSTOM_WMS_PASSWORD
      },
      capabilities: ['inventory_management', 'pick_pack', 'location_management']
    });
  }

  /**
   * Connect to warehouse system
   */
  async connectToWarehouseSystem(systemId: string): Promise<boolean> {
    try {
      const system = this.warehouseSystems.get(systemId);
      if (!system) {
        throw new Error(`Warehouse system not found: ${systemId}`);
      }

      this.logger.info('Connecting to warehouse system', { systemId, systemName: system.name });

      // Test connection to warehouse system
      const isConnected = await this.testWarehouseConnection(system);
      
      if (isConnected) {
        this.logger.info('Successfully connected to warehouse system', { systemId });
        return true;
      } else {
        throw new Error('Failed to connect to warehouse system');
      }

    } catch (error) {
      this.logger.error('Error connecting to warehouse system', { systemId, error });
      return false;
    }
  }

  /**
   * Test connection to warehouse system
   */
  private async testWarehouseConnection(system: WarehouseSystem): Promise<boolean> {
    // Mock connection test - in production, this would make actual API calls
    switch (system.id) {
      case 'netsuite':
        return this.testNetSuiteConnection(system);
      case 'sap':
        return this.testSAPConnection(system);
      case 'manhattan':
        return this.testManhattanConnection(system);
      case 'custom':
        return this.testCustomConnection(system);
      default:
        return false;
    }
  }

  /**
   * Test NetSuite connection
   */
  private async testNetSuiteConnection(system: WarehouseSystem): Promise<boolean> {
    // Mock NetSuite API test
    return true;
  }

  /**
   * Test SAP connection
   */
  private async testSAPConnection(system: WarehouseSystem): Promise<boolean> {
    // Mock SAP API test
    return true;
  }

  /**
   * Test Manhattan connection
   */
  private async testManhattanConnection(system: WarehouseSystem): Promise<boolean> {
    // Mock Manhattan API test
    return true;
  }

  /**
   * Test custom WMS connection
   */
  private async testCustomConnection(system: WarehouseSystem): Promise<boolean> {
    // Mock custom WMS API test
    return true;
  }

  /**
   * Create pick task for order
   */
  async createPickTask(orderId: string, items: Array<{ sku: string; quantity: number }>): Promise<PickTask> {
    try {
      this.logger.info('Creating pick task', { orderId, itemCount: items.length });

      // Get order details
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      });

      if (!order) {
        throw new Error(`Order not found: ${orderId}`);
      }

      // Determine pick locations for each item
      const pickItems = await this.determinePickLocations(items);

      // Create pick task
      const pickTask: PickTask = {
        id: `pick_${Date.now()}`,
        orderId,
        items: pickItems,
        priority: this.determinePickPriority(order),
        status: 'pending',
        createdAt: new Date()
      };

      // Store pick task in database
      await this.storePickTask(pickTask);

      this.logger.info('Pick task created successfully', { pickTaskId: pickTask.id });
      return pickTask;

    } catch (error) {
      this.logger.error('Error creating pick task', { orderId, error });
      throw error;
    }
  }

  /**
   * Determine pick locations for items
   */
  private async determinePickLocations(items: Array<{ sku: string; quantity: number }>): Promise<PickTask['items']> {
    const pickItems: PickTask['items'] = [];

    for (const item of items) {
      // Get product inventory locations
      const locations = await this.getProductLocations(item.sku);
      
      if (locations.length === 0) {
        throw new Error(`No inventory location found for SKU: ${item.sku}`);
      }

      // Select best location (could be based on proximity, availability, etc.)
      const bestLocation = this.selectBestPickLocation(locations, item.quantity);
      
      pickItems.push({
        sku: item.sku,
        quantity: item.quantity,
        locationId: bestLocation.id,
        status: 'pending'
      });
    }

    return pickItems;
  }

  /**
   * Get product locations from warehouse system
   */
  private async getProductLocations(sku: string): Promise<WarehouseLocation[]> {
    // Mock location data - in production, this would query the warehouse system
    return [
      {
        id: `loc_${sku}_1`,
        name: 'A1-B2-C3',
        type: 'storage',
        zone: 'A',
        aisle: '1',
        shelf: 'B',
        bin: '2',
        capacity: 100,
        currentOccupancy: 50,
        status: 'active'
      },
      {
        id: `loc_${sku}_2`,
        name: 'A2-B3-C4',
        type: 'storage',
        zone: 'A',
        aisle: '2',
        shelf: 'B',
        bin: '3',
        capacity: 200,
        currentOccupancy: 75,
        status: 'active'
      }
    ];
  }

  /**
   * Select best pick location
   */
  private selectBestPickLocation(locations: WarehouseLocation[], requiredQuantity: number): WarehouseLocation {
    // Simple selection logic - could be enhanced with more sophisticated algorithms
    return locations
      .filter(loc => loc.status === 'active' && loc.currentOccupancy >= requiredQuantity)
      .sort((a, b) => a.currentOccupancy - b.currentOccupancy)[0];
  }

  /**
   * Determine pick priority based on order
   */
  private determinePickPriority(order: any): PickTask['priority'] {
    // Priority logic based on order characteristics
    if (order.isRush || order.serviceType === 'Next Day Air') {
      return 'urgent';
    } else if (order.serviceType === '2nd Day Air') {
      return 'high';
    } else if (order.totalAmount > 1000) {
      return 'high';
    } else {
      return 'medium';
    }
  }

  /**
   * Store pick task in database
   */
  private async storePickTask(pickTask: PickTask): Promise<void> {
    await prisma.pickTask.create({
      data: {
        id: pickTask.id,
        orderId: pickTask.orderId,
        items: pickTask.items,
        assignedTo: pickTask.assignedTo,
        priority: pickTask.priority,
        status: pickTask.status,
        createdAt: pickTask.createdAt,
        startedAt: pickTask.startedAt,
        completedAt: pickTask.completedAt
      }
    });
  }

  /**
   * Start pick task
   */
  async startPickTask(pickTaskId: string, assignedTo: string): Promise<PickTask> {
    try {
      const pickTask = await prisma.pickTask.findUnique({
        where: { id: pickTaskId }
      });

      if (!pickTask) {
        throw new Error(`Pick task not found: ${pickTaskId}`);
      }

      if (pickTask.status !== 'pending') {
        throw new Error(`Pick task is not in pending status: ${pickTask.status}`);
      }

      const updatedTask = await prisma.pickTask.update({
        where: { id: pickTaskId },
        data: {
          assignedTo,
          status: 'in_progress',
          startedAt: new Date()
        }
      });

      this.logger.info('Pick task started', { pickTaskId, assignedTo });
      return updatedTask as PickTask;

    } catch (error) {
      this.logger.error('Error starting pick task', { pickTaskId, error });
      throw error;
    }
  }

  /**
   * Update pick task progress
   */
  async updatePickProgress(pickTaskId: string, updates: {
    itemSku: string;
    pickedQuantity: number;
  }[]): Promise<PickTask> {
    try {
      const pickTask = await prisma.pickTask.findUnique({
        where: { id: pickTaskId }
      });

      if (!pickTask) {
        throw new Error(`Pick task not found: ${pickTaskId}`);
      }

      // Update items with picked quantities
      const items = pickTask.items as PickTask['items'];
      for (const update of updates) {
        const item = items.find(i => i.sku === update.itemSku);
        if (item) {
          item.pickedQuantity = update.pickedQuantity;
          item.status = update.pickedQuantity >= item.quantity ? 'picked' : 'picking';
        }
      }

      // Check if all items are picked
      const allPicked = items.every(item => item.status === 'picked');
      const newStatus = allPicked ? 'completed' : 'in_progress';

      const updatedTask = await prisma.pickTask.update({
        where: { id: pickTaskId },
        data: {
          items,
          status: newStatus,
          completedAt: allPicked ? new Date() : undefined
        }
      });

      this.logger.info('Pick task progress updated', { pickTaskId, allPicked });
      return updatedTask as PickTask;

    } catch (error) {
      this.logger.error('Error updating pick progress', { pickTaskId, error });
      throw error;
    }
  }

  /**
   * Create pack task from pick task
   */
  async createPackTask(pickTaskId: string): Promise<PackTask> {
    try {
      const pickTask = await prisma.pickTask.findUnique({
        where: { id: pickTaskId }
      });

      if (!pickTask) {
        throw new Error(`Pick task not found: ${pickTaskId}`);
      }

      if (pickTask.status !== 'completed') {
        throw new Error(`Pick task must be completed before creating pack task`);
      }

      const packTask: PackTask = {
        id: `pack_${Date.now()}`,
        orderId: pickTask.orderId,
        pickTaskId,
        items: (pickTask.items as PickTask['items']).map(item => ({
          sku: item.sku,
          quantity: item.quantity,
          status: 'pending'
        })),
        status: 'pending',
        createdAt: new Date()
      };

      // Store pack task in database
      await prisma.packTask.create({
        data: {
          id: packTask.id,
          orderId: packTask.orderId,
          pickTaskId: packTask.pickTaskId,
          items: packTask.items,
          assignedTo: packTask.assignedTo,
          status: packTask.status,
          createdAt: packTask.createdAt,
          startedAt: packTask.startedAt,
          completedAt: packTask.completedAt
        }
      });

      this.logger.info('Pack task created', { packTaskId: packTask.id });
      return packTask;

    } catch (error) {
      this.logger.error('Error creating pack task', { pickTaskId, error });
      throw error;
    }
  }

  /**
   * Update pack task progress
   */
  async updatePackProgress(packTaskId: string, updates: {
    itemSku: string;
    packedQuantity: number;
  }[]): Promise<PackTask> {
    try {
      const packTask = await prisma.packTask.findUnique({
        where: { id: packTaskId }
      });

      if (!packTask) {
        throw new Error(`Pack task not found: ${packTaskId}`);
      }

      // Update items with packed quantities
      const items = packTask.items as PackTask['items'];
      for (const update of updates) {
        const item = items.find(i => i.sku === update.itemSku);
        if (item) {
          item.packedQuantity = update.packedQuantity;
          item.status = update.packedQuantity >= item.quantity ? 'packed' : 'packing';
        }
      }

      // Check if all items are packed
      const allPacked = items.every(item => item.status === 'packed');
      const newStatus = allPacked ? 'completed' : 'in_progress';

      const updatedTask = await prisma.packTask.update({
        where: { id: packTaskId },
        data: {
          items,
          status: newStatus,
          completedAt: allPacked ? new Date() : undefined
        }
      });

      this.logger.info('Pack task progress updated', { packTaskId, allPacked });
      return updatedTask as PackTask;

    } catch (error) {
      this.logger.error('Error updating pack progress', { packTaskId, error });
      throw error;
    }
  }

  /**
   * Get warehouse locations
   */
  async getWarehouseLocations(tenantId: string, filters?: {
    type?: string;
    zone?: string;
    status?: string;
  }): Promise<WarehouseLocation[]> {
    try {
      // Mock location data - in production, this would query the warehouse system
      const locations: WarehouseLocation[] = [
        {
          id: 'loc_001',
          name: 'A1-B1-C1',
          type: 'storage',
          zone: 'A',
          aisle: '1',
          shelf: 'B',
          bin: '1',
          capacity: 100,
          currentOccupancy: 75,
          status: 'active'
        },
        {
          id: 'loc_002',
          name: 'A1-B1-C2',
          type: 'storage',
          zone: 'A',
          aisle: '1',
          shelf: 'B',
          bin: '2',
          capacity: 100,
          currentOccupancy: 50,
          status: 'active'
        },
        {
          id: 'loc_003',
          name: 'PACK-001',
          type: 'packing',
          zone: 'P',
          aisle: '1',
          shelf: 'A',
          bin: '1',
          capacity: 10,
          currentOccupancy: 3,
          status: 'active'
        }
      ];

      // Apply filters
      let filteredLocations = locations;
      if (filters?.type) {
        filteredLocations = filteredLocations.filter(loc => loc.type === filters.type);
      }
      if (filters?.zone) {
        filteredLocations = filteredLocations.filter(loc => loc.zone === filters.zone);
      }
      if (filters?.status) {
        filteredLocations = filteredLocations.filter(loc => loc.status === filters.status);
      }

      return filteredLocations;

    } catch (error) {
      this.logger.error('Error getting warehouse locations', { tenantId, filters, error });
      throw error;
    }
  }

  /**
   * Generate warehouse report
   */
  async generateWarehouseReport(tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      const pickTasks = await prisma.pickTask.findMany({
        where: {
          order: { tenantId },
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      });

      const packTasks = await prisma.packTask.findMany({
        where: {
          order: { tenantId },
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      });

      const report = {
        period: { startDate, endDate },
        pickTasks: {
          total: pickTasks.length,
          completed: pickTasks.filter(t => t.status === 'completed').length,
          inProgress: pickTasks.filter(t => t.status === 'in_progress').length,
          pending: pickTasks.filter(t => t.status === 'pending').length,
          averageCompletionTime: this.calculateAverageCompletionTime(pickTasks)
        },
        packTasks: {
          total: packTasks.length,
          completed: packTasks.filter(t => t.status === 'completed').length,
          inProgress: packTasks.filter(t => t.status === 'in_progress').length,
          pending: packTasks.filter(t => t.status === 'pending').length,
          averageCompletionTime: this.calculateAverageCompletionTime(packTasks)
        },
        productivity: {
          picksPerHour: this.calculatePicksPerHour(pickTasks),
          packsPerHour: this.calculatePacksPerHour(packTasks)
        }
      };

      return report;

    } catch (error) {
      this.logger.error('Error generating warehouse report', { tenantId, startDate, endDate, error });
      throw error;
    }
  }

  /**
   * Calculate average completion time
   */
  private calculateAverageCompletionTime(tasks: any[]): number {
    const completedTasks = tasks.filter(t => t.completedAt && t.startedAt);
    if (completedTasks.length === 0) return 0;

    const totalTime = completedTasks.reduce((sum, task) => {
      const duration = new Date(task.completedAt).getTime() - new Date(task.startedAt).getTime();
      return sum + duration;
    }, 0);

    return totalTime / completedTasks.length / (1000 * 60); // Convert to minutes
  }

  /**
   * Calculate picks per hour
   */
  private calculatePicksPerHour(pickTasks: any[]): number {
    const completedTasks = pickTasks.filter(t => t.status === 'completed' && t.completedAt && t.startedAt);
    if (completedTasks.length === 0) return 0;

    const totalItems = completedTasks.reduce((sum, task) => {
      const items = task.items as PickTask['items'];
      return sum + items.reduce((itemSum, item) => itemSum + item.quantity, 0);
    }, 0);

    const totalHours = completedTasks.reduce((sum, task) => {
      const duration = new Date(task.completedAt).getTime() - new Date(task.startedAt).getTime();
      return sum + duration;
    }, 0) / (1000 * 60 * 60); // Convert to hours

    return totalHours > 0 ? totalItems / totalHours : 0;
  }

  /**
   * Calculate packs per hour
   */
  private calculatePacksPerHour(packTasks: any[]): number {
    const completedTasks = packTasks.filter(t => t.status === 'completed' && t.completedAt && t.startedAt);
    if (completedTasks.length === 0) return 0;

    const totalItems = completedTasks.reduce((sum, task) => {
      const items = task.items as PackTask['items'];
      return sum + items.reduce((itemSum, item) => itemSum + item.quantity, 0);
    }, 0);

    const totalHours = completedTasks.reduce((sum, task) => {
      const duration = new Date(task.completedAt).getTime() - new Date(task.startedAt).getTime();
      return sum + duration;
    }, 0) / (1000 * 60 * 60); // Convert to hours

    return totalHours > 0 ? totalItems / totalHours : 0;
  }

  /**
   * Get supported warehouse systems
   */
  getSupportedWarehouseSystems(): WarehouseSystem[] {
    return Array.from(this.warehouseSystems.values());
  }
} 