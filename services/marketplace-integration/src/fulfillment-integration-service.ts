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

export interface ShippingCarrier {
  id: string;
  name: string;
  code: string;
  apiEndpoint: string;
  credentials: any;
  supportedServices: string[];
  labelFormat: 'PDF' | 'ZPL' | 'EPL';
  trackingFormat: string;
}

export interface ShippingLabel {
  id: string;
  orderId: string;
  carrierId: string;
  trackingNumber: string;
  labelUrl: string;
  labelData: Buffer;
  serviceType: string;
  cost: number;
  estimatedDelivery: Date;
  createdAt: Date;
}

export interface FulfillmentRequest {
  orderId: string;
  items: Array<{
    sku: string;
    quantity: number;
    weight?: number;
    dimensions?: {
      length: number;
      width: number;
      height: number;
    };
  }>;
  shippingAddress: {
    name: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone?: string;
    email?: string;
  };
  serviceType: string;
  carrierPreference?: string;
}

export interface FulfillmentResponse {
  success: boolean;
  trackingNumber?: string;
  labelUrl?: string;
  labelData?: Buffer;
  cost?: number;
  estimatedDelivery?: Date;
  error?: string;
}

export class FulfillmentIntegrationService {
  private logger: Logger;
  private carriers: Map<string, ShippingCarrier> = new Map();

  constructor() {
    this.logger = new Logger('FulfillmentIntegrationService');
    this.initializeCarriers();
  }

  /**
   * Initialize supported shipping carriers
   */
  private initializeCarriers(): void {
    // UPS Integration
    this.carriers.set('ups', {
      id: 'ups',
      name: 'United Parcel Service',
      code: 'UPS',
      apiEndpoint: 'https://onlinetools.ups.com/api',
      credentials: {
        accessKey: process.env.UPS_ACCESS_KEY,
        username: process.env.UPS_USERNAME,
        password: process.env.UPS_PASSWORD,
        accountNumber: process.env.UPS_ACCOUNT_NUMBER
      },
      supportedServices: ['Ground', '2nd Day Air', 'Next Day Air', '3 Day Select'],
      labelFormat: 'PDF',
      trackingFormat: '1Z[0-9A-Z]{16}'
    });

    // FedEx Integration
    this.carriers.set('fedex', {
      id: 'fedex',
      name: 'Federal Express',
      code: 'FEDEX',
      apiEndpoint: 'https://apis-sandbox.fedex.com',
      credentials: {
        clientId: process.env.FEDEX_CLIENT_ID,
        clientSecret: process.env.FEDEX_CLIENT_SECRET,
        accountNumber: process.env.FEDEX_ACCOUNT_NUMBER
      },
      supportedServices: ['Ground', '2Day', 'Standard Overnight', 'Priority Overnight'],
      labelFormat: 'PDF',
      trackingFormat: '[0-9]{12,15}'
    });

    // USPS Integration
    this.carriers.set('usps', {
      id: 'usps',
      name: 'United States Postal Service',
      code: 'USPS',
      apiEndpoint: 'https://secure.shippingapis.com/ShippingAPI.dll',
      credentials: {
        userId: process.env.USPS_USER_ID,
        password: process.env.USPS_PASSWORD
      },
      supportedServices: ['Priority Mail', 'First Class', 'Media Mail', 'Parcel Select'],
      labelFormat: 'PDF',
      trackingFormat: '[0-9]{20,22}'
    });

    // DHL Integration
    this.carriers.set('dhl', {
      id: 'dhl',
      name: 'DHL Express',
      code: 'DHL',
      apiEndpoint: 'https://api-mock.dhl.com/mydhlapi',
      credentials: {
        apiKey: process.env.DHL_API_KEY,
        accountNumber: process.env.DHL_ACCOUNT_NUMBER
      },
      supportedServices: ['Express', 'Ground', 'Same Day'],
      labelFormat: 'PDF',
      trackingFormat: '[0-9]{10,11}'
    });
  }

  /**
   * Create shipping label for an order
   */
  async createShippingLabel(request: FulfillmentRequest): Promise<FulfillmentResponse> {
    try {
      this.logger.info('Creating shipping label', { orderId: request.orderId });

      // Get order details
      const order = await prisma.order.findUnique({
        where: { id: request.orderId },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      });

      if (!order) {
        throw new Error(`Order not found: ${request.orderId}`);
      }

      // Determine best carrier and service
      const carrier = this.selectBestCarrier(request);
      if (!carrier) {
        throw new Error('No suitable carrier found for this shipment');
      }

      // Generate shipping label
      const label = await this.generateLabel(carrier, request, order);

      // Store label information
      await this.storeShippingLabel(label, order.id);

      // Update order status
      await prisma.order.update({
        where: { id: request.orderId },
        data: {
          status: 'shipped',
          trackingNumber: label.trackingNumber,
          shippedAt: new Date()
        }
      });

      return {
        success: true,
        trackingNumber: label.trackingNumber,
        labelUrl: label.labelUrl,
        labelData: label.labelData,
        cost: label.cost,
        estimatedDelivery: label.estimatedDelivery
      };

    } catch (error) {
      this.logger.error('Error creating shipping label', { orderId: request.orderId, error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create shipping label'
      };
    }
  }

  /**
   * Select the best carrier for the shipment
   */
  private selectBestCarrier(request: FulfillmentRequest): ShippingCarrier | null {
    const carriers = Array.from(this.carriers.values());
    
    // Filter carriers by service type
    const suitableCarriers = carriers.filter(carrier => 
      carrier.supportedServices.includes(request.serviceType)
    );

    if (suitableCarriers.length === 0) {
      return null;
    }

    // If carrier preference is specified, use it
    if (request.carrierPreference) {
      const preferred = suitableCarriers.find(c => c.id === request.carrierPreference);
      if (preferred) return preferred;
    }

    // Default to first suitable carrier (could be enhanced with cost comparison)
    return suitableCarriers[0];
  }

  /**
   * Generate shipping label with carrier API
   */
  private async generateLabel(
    carrier: ShippingCarrier, 
    request: FulfillmentRequest, 
    order: any
  ): Promise<ShippingLabel> {
    switch (carrier.id) {
      case 'ups':
        return this.generateUPSLabel(carrier, request, order);
      case 'fedex':
        return this.generateFedExLabel(carrier, request, order);
      case 'usps':
        return this.generateUSPSLabel(carrier, request, order);
      case 'dhl':
        return this.generateDHLLabel(carrier, request, order);
      default:
        throw new Error(`Unsupported carrier: ${carrier.id}`);
    }
  }

  /**
   * Generate UPS shipping label
   */
  private async generateUPSLabel(
    carrier: ShippingCarrier, 
    request: FulfillmentRequest, 
    order: any
  ): Promise<ShippingLabel> {
    // UPS API implementation
    const trackingNumber = this.generateTrackingNumber(carrier);
    const labelData = Buffer.from('UPS Label Data'); // Mock label data
    
    return {
      id: `ups_${Date.now()}`,
      orderId: request.orderId,
      carrierId: carrier.id,
      trackingNumber,
      labelUrl: `https://www.ups.com/track?tracknum=${trackingNumber}`,
      labelData,
      serviceType: request.serviceType,
      cost: this.calculateShippingCost(carrier, request),
      estimatedDelivery: this.calculateEstimatedDelivery(carrier, request.serviceType),
      createdAt: new Date()
    };
  }

  /**
   * Generate FedEx shipping label
   */
  private async generateFedExLabel(
    carrier: ShippingCarrier, 
    request: FulfillmentRequest, 
    order: any
  ): Promise<ShippingLabel> {
    // FedEx API implementation
    const trackingNumber = this.generateTrackingNumber(carrier);
    const labelData = Buffer.from('FedEx Label Data'); // Mock label data
    
    return {
      id: `fedex_${Date.now()}`,
      orderId: request.orderId,
      carrierId: carrier.id,
      trackingNumber,
      labelUrl: `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`,
      labelData,
      serviceType: request.serviceType,
      cost: this.calculateShippingCost(carrier, request),
      estimatedDelivery: this.calculateEstimatedDelivery(carrier, request.serviceType),
      createdAt: new Date()
    };
  }

  /**
   * Generate USPS shipping label
   */
  private async generateUSPSLabel(
    carrier: ShippingCarrier, 
    request: FulfillmentRequest, 
    order: any
  ): Promise<ShippingLabel> {
    // USPS API implementation
    const trackingNumber = this.generateTrackingNumber(carrier);
    const labelData = Buffer.from('USPS Label Data'); // Mock label data
    
    return {
      id: `usps_${Date.now()}`,
      orderId: request.orderId,
      carrierId: carrier.id,
      trackingNumber,
      labelUrl: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
      labelData,
      serviceType: request.serviceType,
      cost: this.calculateShippingCost(carrier, request),
      estimatedDelivery: this.calculateEstimatedDelivery(carrier, request.serviceType),
      createdAt: new Date()
    };
  }

  /**
   * Generate DHL shipping label
   */
  private async generateDHLLabel(
    carrier: ShippingCarrier, 
    request: FulfillmentRequest, 
    order: any
  ): Promise<ShippingLabel> {
    // DHL API implementation
    const trackingNumber = this.generateTrackingNumber(carrier);
    const labelData = Buffer.from('DHL Label Data'); // Mock label data
    
    return {
      id: `dhl_${Date.now()}`,
      orderId: request.orderId,
      carrierId: carrier.id,
      trackingNumber,
      labelUrl: `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`,
      labelData,
      serviceType: request.serviceType,
      cost: this.calculateShippingCost(carrier, request),
      estimatedDelivery: this.calculateEstimatedDelivery(carrier, request.serviceType),
      createdAt: new Date()
    };
  }

  /**
   * Generate tracking number for carrier
   */
  private generateTrackingNumber(carrier: ShippingCarrier): string {
    switch (carrier.id) {
      case 'ups':
        return `1Z${Math.random().toString(36).substring(2, 18).toUpperCase()}`;
      case 'fedex':
        return Math.random().toString().substring(2, 14);
      case 'usps':
        return `9400${Math.random().toString().substring(2, 22)}`;
      case 'dhl':
        return Math.random().toString().substring(2, 12);
      default:
        return Math.random().toString().substring(2, 12);
    }
  }

  /**
   * Calculate shipping cost
   */
  private calculateShippingCost(carrier: ShippingCarrier, request: FulfillmentRequest): number {
    // Mock cost calculation - in production, this would call carrier rate APIs
    const baseCosts: { [key: string]: number } = {
      'Ground': 8.99,
      '2nd Day Air': 15.99,
      'Next Day Air': 25.99,
      'Priority Mail': 7.99,
      'First Class': 4.99,
      'Express': 22.99
    };

    return baseCosts[request.serviceType] || 10.99;
  }

  /**
   * Calculate estimated delivery date
   */
  private calculateEstimatedDelivery(carrier: ShippingCarrier, serviceType: string): Date {
    const deliveryDays: { [key: string]: number } = {
      'Ground': 5,
      '2nd Day Air': 2,
      'Next Day Air': 1,
      'Priority Mail': 3,
      'First Class': 5,
      'Express': 2
    };

    const days = deliveryDays[serviceType] || 3;
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + days);
    return deliveryDate;
  }

  /**
   * Store shipping label in database
   */
  private async storeShippingLabel(label: ShippingLabel, orderId: string): Promise<void> {
    await prisma.shippingLabel.create({
      data: {
        id: label.id,
        orderId,
        carrierId: label.carrierId,
        trackingNumber: label.trackingNumber,
        labelUrl: label.labelUrl,
        serviceType: label.serviceType,
        cost: label.cost,
        estimatedDelivery: label.estimatedDelivery
      }
    });
  }

  /**
   * Update tracking information
   */
  async updateTrackingInfo(trackingNumber: string): Promise<any> {
    try {
      this.logger.info('Updating tracking info', { trackingNumber });

      // Find the shipping label
      const label = await prisma.shippingLabel.findFirst({
        where: { trackingNumber },
        include: {
          order: true
        }
      });

      if (!label) {
        throw new Error(`Shipping label not found: ${trackingNumber}`);
      }

      // Get carrier
      const carrier = this.carriers.get(label.carrierId);
      if (!carrier) {
        throw new Error(`Carrier not found: ${label.carrierId}`);
      }

      // Get tracking info from carrier API
      const trackingInfo = await this.getCarrierTrackingInfo(carrier, trackingNumber);

      // Update tracking info in database
      await prisma.trackingUpdate.create({
        data: {
          trackingNumber,
          status: trackingInfo.status,
          location: trackingInfo.location,
          timestamp: trackingInfo.timestamp,
          description: trackingInfo.description
        }
      });

      // Update order status if delivered
      if (trackingInfo.status === 'delivered') {
        await prisma.order.update({
          where: { id: label.orderId },
          data: {
            status: 'delivered',
            deliveredAt: trackingInfo.timestamp
          }
        });
      }

      return trackingInfo;

    } catch (error) {
      this.logger.error('Error updating tracking info', { trackingNumber, error });
      throw error;
    }
  }

  /**
   * Get tracking information from carrier API
   */
  private async getCarrierTrackingInfo(carrier: ShippingCarrier, trackingNumber: string): Promise<any> {
    // Mock tracking info - in production, this would call carrier tracking APIs
    const statuses = ['in_transit', 'out_for_delivery', 'delivered'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

    return {
      status: randomStatus,
      location: 'Distribution Center',
      timestamp: new Date(),
      description: `Package ${randomStatus.replace('_', ' ')}`
    };
  }

  /**
   * Generate fulfillment report
   */
  async generateFulfillmentReport(tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      const orders = await prisma.order.findMany({
        where: {
          tenantId,
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          items: true,
          shippingLabel: true
        }
      });

      const report = {
        period: { startDate, endDate },
        totalOrders: orders.length,
        shippedOrders: orders.filter(o => o.status === 'shipped').length,
        deliveredOrders: orders.filter(o => o.status === 'delivered').length,
        totalShippingCost: orders.reduce((sum, o) => sum + (o.shippingLabel?.cost || 0), 0),
        averageShippingCost: 0,
        carrierBreakdown: {} as any,
        serviceTypeBreakdown: {} as any
      };

      // Calculate averages and breakdowns
      if (report.shippedOrders > 0) {
        report.averageShippingCost = report.totalShippingCost / report.shippedOrders;
      }

      // Carrier breakdown
      orders.forEach(order => {
        if (order.shippingLabel) {
          const carrier = order.shippingLabel.carrierId;
          report.carrierBreakdown[carrier] = (report.carrierBreakdown[carrier] || 0) + 1;
        }
      });

      // Service type breakdown
      orders.forEach(order => {
        if (order.shippingLabel) {
          const service = order.shippingLabel.serviceType;
          report.serviceTypeBreakdown[service] = (report.serviceTypeBreakdown[service] || 0) + 1;
        }
      });

      return report;

    } catch (error) {
      this.logger.error('Error generating fulfillment report', { tenantId, startDate, endDate, error });
      throw error;
    }
  }

  /**
   * Get supported carriers
   */
  getSupportedCarriers(): ShippingCarrier[] {
    return Array.from(this.carriers.values());
  }

  /**
   * Get carrier by ID
   */
  getCarrier(carrierId: string): ShippingCarrier | undefined {
    return this.carriers.get(carrierId);
  }
} 