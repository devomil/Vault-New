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

export interface StockLevel {
  productId: string;
  sku: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  reorderPoint: number;
  reorderQuantity: number;
  safetyStock: number;
  leadTime: number;
  lastUpdated: Date;
}

export interface StockAlert {
  id: string;
  productId: string;
  sku: string;
  alertType: 'low_stock' | 'out_of_stock' | 'overstock' | 'expiring' | 'quality_issue';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  currentStock: number;
  threshold: number;
  status: 'active' | 'acknowledged' | 'resolved';
  createdAt: Date;
  resolvedAt?: Date;
}

export interface ReorderRequest {
  id: string;
  productId: string;
  sku: string;
  vendorId: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'approved' | 'ordered' | 'received' | 'cancelled';
  expectedDelivery: Date;
  createdAt: Date;
  orderedAt?: Date;
  receivedAt?: Date;
}

export interface StockTransfer {
  id: string;
  fromLocationId: string;
  toLocationId: string;
  items: Array<{
    sku: string;
    quantity: number;
    transferredQuantity?: number;
    status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
  }>;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface InventoryForecast {
  productId: string;
  sku: string;
  forecastPeriod: 'daily' | 'weekly' | 'monthly';
  forecastData: Array<{
    date: Date;
    predictedDemand: number;
    confidence: number;
  }>;
  lastUpdated: Date;
}

export class StockManagementService {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('StockManagementService');
  }

  /**
   * Monitor stock levels and generate alerts
   */
  async monitorStockLevels(tenantId: string): Promise<StockAlert[]> {
    try {
      this.logger.info('Starting stock level monitoring', { tenantId });

      const alerts: StockAlert[] = [];
      
      // Get all products with their current stock levels
      const products = await prisma.product.findMany({
        where: { tenantId },
        include: {
          vendorProductMappings: true
        }
      });

      for (const product of products) {
        const stockLevel = await this.getCurrentStockLevel(product.id);
        
        // Check for low stock alerts
        if (stockLevel.availableStock <= stockLevel.reorderPoint) {
          const alert = await this.createStockAlert({
            productId: product.id,
            sku: product.sku,
            alertType: stockLevel.availableStock === 0 ? 'out_of_stock' : 'low_stock',
            severity: this.determineAlertSeverity(stockLevel),
            message: this.generateAlertMessage(stockLevel),
            currentStock: stockLevel.currentStock,
            threshold: stockLevel.reorderPoint
          });
          
          if (alert) alerts.push(alert);
        }

        // Check for overstock alerts (optional)
        if (stockLevel.currentStock > stockLevel.reorderPoint * 3) {
          const alert = await this.createStockAlert({
            productId: product.id,
            sku: product.sku,
            alertType: 'overstock',
            severity: 'medium',
            message: `Product ${product.sku} is overstocked with ${stockLevel.currentStock} units`,
            currentStock: stockLevel.currentStock,
            threshold: stockLevel.reorderPoint * 3
          });
          
          if (alert) alerts.push(alert);
        }
      }

      this.logger.info('Stock monitoring completed', { tenantId, alertCount: alerts.length });
      return alerts;

    } catch (error) {
      this.logger.error('Error monitoring stock levels', { tenantId, error });
      throw error;
    }
  }

  /**
   * Get current stock level for a product
   */
  async getCurrentStockLevel(productId: string): Promise<StockLevel> {
    try {
      // Get product details
      const product = await prisma.product.findUnique({
        where: { id: productId },
        include: {
          vendorProductMappings: true
        }
      });

      if (!product) {
        throw new Error(`Product not found: ${productId}`);
      }

      // Get current inventory from warehouse system
      const currentStock = await this.getWarehouseStock(productId);
      
      // Get reserved stock (items in pending orders)
      const reservedStock = await this.getReservedStock(productId);
      
      // Calculate available stock
      const availableStock = Math.max(0, currentStock - reservedStock);

      // Get reorder settings
      const reorderSettings = await this.getReorderSettings(productId);

      return {
        productId,
        sku: product.sku,
        currentStock,
        reservedStock,
        availableStock,
        reorderPoint: reorderSettings.reorderPoint,
        reorderQuantity: reorderSettings.reorderQuantity,
        safetyStock: reorderSettings.safetyStock,
        leadTime: reorderSettings.leadTime,
        lastUpdated: new Date()
      };

    } catch (error) {
      this.logger.error('Error getting stock level', { productId, error });
      throw error;
    }
  }

  /**
   * Get warehouse stock for a product
   */
  private async getWarehouseStock(productId: string): Promise<number> {
    // Mock warehouse stock query - in production, this would query the warehouse system
    const mockStock = Math.floor(Math.random() * 100);
    return mockStock;
  }

  /**
   * Get reserved stock for a product
   */
  private async getReservedStock(productId: string): Promise<number> {
    try {
      const reservedItems = await prisma.orderItem.aggregate({
        where: {
          productId,
          order: {
            status: {
              in: ['pending', 'confirmed', 'processing']
            }
          }
        },
        _sum: {
          quantity: true
        }
      });

      return reservedItems._sum.quantity || 0;

    } catch (error) {
      this.logger.error('Error getting reserved stock', { productId, error });
      return 0;
    }
  }

  /**
   * Get reorder settings for a product
   */
  private async getReorderSettings(productId: string): Promise<{
    reorderPoint: number;
    reorderQuantity: number;
    safetyStock: number;
    leadTime: number;
  }> {
    // Mock reorder settings - in production, this would come from product configuration
    return {
      reorderPoint: 10,
      reorderQuantity: 50,
      safetyStock: 5,
      leadTime: 7 // days
    };
  }

  /**
   * Determine alert severity based on stock level
   */
  private determineAlertSeverity(stockLevel: StockLevel): StockAlert['severity'] {
    if (stockLevel.availableStock === 0) return 'critical';
    if (stockLevel.availableStock <= stockLevel.safetyStock) return 'high';
    if (stockLevel.availableStock <= stockLevel.reorderPoint) return 'medium';
    return 'low';
  }

  /**
   * Generate alert message
   */
  private generateAlertMessage(stockLevel: StockLevel): string {
    if (stockLevel.availableStock === 0) {
      return `Product ${stockLevel.sku} is out of stock. Reorder immediately.`;
    } else if (stockLevel.availableStock <= stockLevel.safetyStock) {
      return `Product ${stockLevel.sku} is critically low on stock (${stockLevel.availableStock} units remaining).`;
    } else {
      return `Product ${stockLevel.sku} has reached reorder point (${stockLevel.availableStock} units remaining).`;
    }
  }

  /**
   * Create stock alert
   */
  private async createStockAlert(alertData: Omit<StockAlert, 'id' | 'createdAt'>): Promise<StockAlert | null> {
    try {
      // Check if alert already exists
      const existingAlert = await prisma.stockAlert.findFirst({
        where: {
          productId: alertData.productId,
          alertType: alertData.alertType,
          status: 'active'
        }
      });

      if (existingAlert) {
        // Update existing alert
        const updatedAlert = await prisma.stockAlert.update({
          where: { id: existingAlert.id },
          data: {
            currentStock: alertData.currentStock,
            message: alertData.message,
            updatedAt: new Date()
          }
        });

        return updatedAlert as StockAlert;
      } else {
        // Create new alert
        const newAlert = await prisma.stockAlert.create({
          data: {
            productId: alertData.productId,
            sku: alertData.sku,
            alertType: alertData.alertType,
            severity: alertData.severity,
            message: alertData.message,
            currentStock: alertData.currentStock,
            threshold: alertData.threshold,
            status: 'active'
          }
        });

        return newAlert as StockAlert;
      }

    } catch (error) {
      this.logger.error('Error creating stock alert', { alertData, error });
      return null;
    }
  }

  /**
   * Generate automated reorder requests
   */
  async generateReorderRequests(tenantId: string): Promise<ReorderRequest[]> {
    try {
      this.logger.info('Generating reorder requests', { tenantId });

      const reorderRequests: ReorderRequest[] = [];
      
      // Get active low stock alerts
      const lowStockAlerts = await prisma.stockAlert.findMany({
        where: {
          status: 'active',
          alertType: {
            in: ['low_stock', 'out_of_stock']
          },
          product: {
            tenantId
          }
        },
        include: {
          product: {
            include: {
              vendorProductMappings: true
            }
          }
        }
      });

      for (const alert of lowStockAlerts) {
        const stockLevel = await this.getCurrentStockLevel(alert.productId);
        
        // Check if reorder is needed
        if (stockLevel.availableStock <= stockLevel.reorderPoint) {
          const reorderRequest = await this.createReorderRequest({
            productId: alert.productId,
            sku: alert.sku,
            quantity: stockLevel.reorderQuantity,
            priority: alert.severity === 'critical' ? 'urgent' : 'high'
          });

          if (reorderRequest) {
            reorderRequests.push(reorderRequest);
          }
        }
      }

      this.logger.info('Reorder requests generated', { tenantId, requestCount: reorderRequests.length });
      return reorderRequests;

    } catch (error) {
      this.logger.error('Error generating reorder requests', { tenantId, error });
      throw error;
    }
  }

  /**
   * Create reorder request
   */
  private async createReorderRequest(requestData: {
    productId: string;
    sku: string;
    quantity: number;
    priority: ReorderRequest['priority'];
  }): Promise<ReorderRequest | null> {
    try {
      // Get product and vendor information
      const product = await prisma.product.findUnique({
        where: { id: requestData.productId },
        include: {
          vendorProductMappings: {
            include: {
              vendor: true
            }
          }
        }
      });

      if (!product || product.vendorProductMappings.length === 0) {
        this.logger.warn('No vendor found for product', { productId: requestData.productId });
        return null;
      }

      // Select best vendor (lowest cost, shortest lead time, etc.)
      const bestVendor = this.selectBestVendor(product.vendorProductMappings);
      
      const unitCost = bestVendor.vendorCost || 0;
      const totalCost = unitCost * requestData.quantity;
      const leadTime = this.getVendorLeadTime(bestVendor.vendorId);
      const expectedDelivery = new Date();
      expectedDelivery.setDate(expectedDelivery.getDate() + leadTime);

      const reorderRequest: ReorderRequest = {
        id: `reorder_${Date.now()}`,
        productId: requestData.productId,
        sku: requestData.sku,
        vendorId: bestVendor.vendorId,
        quantity: requestData.quantity,
        unitCost,
        totalCost,
        priority: requestData.priority,
        status: 'pending',
        expectedDelivery,
        createdAt: new Date()
      };

      // Store reorder request in database
      await prisma.reorderRequest.create({
        data: {
          id: reorderRequest.id,
          productId: reorderRequest.productId,
          sku: reorderRequest.sku,
          vendorId: reorderRequest.vendorId,
          quantity: reorderRequest.quantity,
          unitCost: reorderRequest.unitCost,
          totalCost: reorderRequest.totalCost,
          priority: reorderRequest.priority,
          status: reorderRequest.status,
          expectedDelivery: reorderRequest.expectedDelivery,
          createdAt: reorderRequest.createdAt
        }
      });

      this.logger.info('Reorder request created', { reorderId: reorderRequest.id });
      return reorderRequest;

    } catch (error) {
      this.logger.error('Error creating reorder request', { requestData, error });
      return null;
    }
  }

  /**
   * Select best vendor for reorder
   */
  private selectBestVendor(vendorMappings: any[]): any {
    // Simple selection logic - could be enhanced with more sophisticated algorithms
    return vendorMappings
      .filter(vm => vm.vendorCost && vm.vendorQuantity && vm.vendorQuantity > 0)
      .sort((a, b) => (a.vendorCost || 0) - (b.vendorCost || 0))[0];
  }

  /**
   * Get vendor lead time
   */
  private getVendorLeadTime(vendorId: string): number {
    // Mock lead time - in production, this would come from vendor configuration
    const leadTimes: { [key: string]: number } = {
      'vendor_1': 7,
      'vendor_2': 5,
      'vendor_3': 10
    };
    
    return leadTimes[vendorId] || 7;
  }

  /**
   * Create stock transfer between locations
   */
  async createStockTransfer(transferData: {
    fromLocationId: string;
    toLocationId: string;
    items: Array<{ sku: string; quantity: number }>;
    priority?: StockTransfer['priority'];
  }): Promise<StockTransfer> {
    try {
      this.logger.info('Creating stock transfer', { 
        fromLocation: transferData.fromLocationId, 
        toLocation: transferData.toLocationId,
        itemCount: transferData.items.length 
      });

      const stockTransfer: StockTransfer = {
        id: `transfer_${Date.now()}`,
        fromLocationId: transferData.fromLocationId,
        toLocationId: transferData.toLocationId,
        items: transferData.items.map(item => ({
          sku: item.sku,
          quantity: item.quantity,
          status: 'pending'
        })),
        status: 'pending',
        priority: transferData.priority || 'medium',
        createdAt: new Date()
      };

      // Store stock transfer in database
      await prisma.stockTransfer.create({
        data: {
          id: stockTransfer.id,
          fromLocationId: stockTransfer.fromLocationId,
          toLocationId: stockTransfer.toLocationId,
          items: stockTransfer.items,
          status: stockTransfer.status,
          priority: stockTransfer.priority,
          createdAt: stockTransfer.createdAt
        }
      });

      this.logger.info('Stock transfer created', { transferId: stockTransfer.id });
      return stockTransfer;

    } catch (error) {
      this.logger.error('Error creating stock transfer', { transferData, error });
      throw error;
    }
  }

  /**
   * Update stock transfer progress
   */
  async updateTransferProgress(transferId: string, updates: {
    itemSku: string;
    transferredQuantity: number;
  }[]): Promise<StockTransfer> {
    try {
      const transfer = await prisma.stockTransfer.findUnique({
        where: { id: transferId }
      });

      if (!transfer) {
        throw new Error(`Stock transfer not found: ${transferId}`);
      }

      // Update items with transferred quantities
      const items = transfer.items as StockTransfer['items'];
      for (const update of updates) {
        const item = items.find(i => i.sku === update.itemSku);
        if (item) {
          item.transferredQuantity = update.transferredQuantity;
          item.status = update.transferredQuantity >= item.quantity ? 'completed' : 'in_transit';
        }
      }

      // Check if all items are completed
      const allCompleted = items.every(item => item.status === 'completed');
      const newStatus = allCompleted ? 'completed' : 'in_progress';

      const updatedTransfer = await prisma.stockTransfer.update({
        where: { id: transferId },
        data: {
          items,
          status: newStatus,
          startedAt: transfer.status === 'pending' ? new Date() : transfer.startedAt,
          completedAt: allCompleted ? new Date() : undefined
        }
      });

      this.logger.info('Stock transfer progress updated', { transferId, allCompleted });
      return updatedTransfer as StockTransfer;

    } catch (error) {
      this.logger.error('Error updating transfer progress', { transferId, error });
      throw error;
    }
  }

  /**
   * Generate inventory forecast
   */
  async generateInventoryForecast(productId: string, period: 'daily' | 'weekly' | 'monthly' = 'weekly'): Promise<InventoryForecast> {
    try {
      this.logger.info('Generating inventory forecast', { productId, period });

      // Get historical sales data
      const historicalData = await this.getHistoricalSalesData(productId, period);
      
      // Generate forecast using simple moving average (could be enhanced with ML models)
      const forecastData = this.calculateForecast(historicalData, period);

      const forecast: InventoryForecast = {
        productId,
        sku: await this.getProductSku(productId),
        forecastPeriod: period,
        forecastData,
        lastUpdated: new Date()
      };

      // Store forecast in database
      await prisma.inventoryForecast.upsert({
        where: {
          productId_period: {
            productId,
            period
          }
        },
        update: {
          forecastData: forecast.forecastData,
          lastUpdated: forecast.lastUpdated
        },
        create: {
          productId: forecast.productId,
          sku: forecast.sku,
          forecastPeriod: forecast.forecastPeriod,
          forecastData: forecast.forecastData,
          lastUpdated: forecast.lastUpdated
        }
      });

      this.logger.info('Inventory forecast generated', { productId, period });
      return forecast;

    } catch (error) {
      this.logger.error('Error generating inventory forecast', { productId, period, error });
      throw error;
    }
  }

  /**
   * Get historical sales data
   */
  private async getHistoricalSalesData(productId: string, period: 'daily' | 'weekly' | 'monthly'): Promise<any[]> {
    // Mock historical data - in production, this would query order history
    const days = period === 'daily' ? 30 : period === 'weekly' ? 12 : 6;
    const data = [];
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      data.push({
        date,
        sales: Math.floor(Math.random() * 10) + 1
      });
    }
    
    return data;
  }

  /**
   * Calculate forecast using moving average
   */
  private calculateForecast(historicalData: any[], period: 'daily' | 'weekly' | 'monthly'): InventoryForecast['forecastData'] {
    const forecastData: InventoryForecast['forecastData'] = [];
    const windowSize = period === 'daily' ? 7 : period === 'weekly' ? 4 : 3;
    
    for (let i = windowSize; i < historicalData.length; i++) {
      const window = historicalData.slice(i - windowSize, i);
      const average = window.reduce((sum, item) => sum + item.sales, 0) / windowSize;
      
      forecastData.push({
        date: historicalData[i].date,
        predictedDemand: Math.round(average),
        confidence: 0.8 - (i / historicalData.length) * 0.3 // Decreasing confidence for further predictions
      });
    }
    
    return forecastData;
  }

  /**
   * Get product SKU
   */
  private async getProductSku(productId: string): Promise<string> {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { sku: true }
    });
    
    return product?.sku || '';
  }

  /**
   * Get stock alerts
   */
  async getStockAlerts(tenantId: string, filters?: {
    status?: string;
    severity?: string;
    alertType?: string;
  }): Promise<StockAlert[]> {
    try {
      const where: any = {
        product: { tenantId }
      };

      if (filters?.status) where.status = filters.status;
      if (filters?.severity) where.severity = filters.severity;
      if (filters?.alertType) where.alertType = filters.alertType;

      const alerts = await prisma.stockAlert.findMany({
        where,
        orderBy: {
          createdAt: 'desc'
        }
      });

      return alerts as StockAlert[];

    } catch (error) {
      this.logger.error('Error getting stock alerts', { tenantId, filters, error });
      throw error;
    }
  }

  /**
   * Get reorder requests
   */
  async getReorderRequests(tenantId: string, filters?: {
    status?: string;
    priority?: string;
  }): Promise<ReorderRequest[]> {
    try {
      const where: any = {
        product: { tenantId }
      };

      if (filters?.status) where.status = filters.status;
      if (filters?.priority) where.priority = filters.priority;

      const requests = await prisma.reorderRequest.findMany({
        where,
        orderBy: {
          createdAt: 'desc'
        }
      });

      return requests as ReorderRequest[];

    } catch (error) {
      this.logger.error('Error getting reorder requests', { tenantId, filters, error });
      throw error;
    }
  }

  /**
   * Get stock transfers
   */
  async getStockTransfers(tenantId: string, filters?: {
    status?: string;
    priority?: string;
  }): Promise<StockTransfer[]> {
    try {
      const where: any = {
        fromLocation: { tenantId }
      };

      if (filters?.status) where.status = filters.status;
      if (filters?.priority) where.priority = filters.priority;

      const transfers = await prisma.stockTransfer.findMany({
        where,
        orderBy: {
          createdAt: 'desc'
        }
      });

      return transfers as StockTransfer[];

    } catch (error) {
      this.logger.error('Error getting stock transfers', { tenantId, filters, error });
      throw error;
    }
  }
} 