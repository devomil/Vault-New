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

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  variables: string[];
  category: 'order_confirmation' | 'shipping_notification' | 'delivery_confirmation' | 'return_processing' | 'customer_service';
}

export interface EmailRequest {
  to: string;
  templateId: string;
  variables: { [key: string]: string };
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

export interface CustomerServiceTicket {
  id: string;
  orderId?: string;
  customerId: string;
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  category: 'order_issue' | 'shipping_issue' | 'product_issue' | 'billing_issue' | 'general';
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerId: string;
  items: Array<{
    sku: string;
    quantity: number;
    reason: string;
    condition: 'new' | 'used' | 'damaged';
  }>;
  status: 'pending' | 'approved' | 'rejected' | 'processed' | 'completed';
  returnReason: string;
  returnMethod: 'shipping' | 'drop_off';
  returnLabel?: string;
  refundAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CustomerCommunicationService {
  private logger: Logger;
  private emailTemplates: Map<string, EmailTemplate> = new Map();

  constructor() {
    this.logger = new Logger('CustomerCommunicationService');
    this.initializeEmailTemplates();
  }

  /**
   * Initialize email templates
   */
  private initializeEmailTemplates(): void {
    // Order Confirmation Template
    this.emailTemplates.set('order_confirmation', {
      id: 'order_confirmation',
      name: 'Order Confirmation',
      subject: 'Order Confirmation - Order #{orderNumber}',
      htmlBody: `
        <h2>Thank you for your order!</h2>
        <p>Dear {customerName},</p>
        <p>We've received your order and are processing it now.</p>
        <h3>Order Details:</h3>
        <p><strong>Order Number:</strong> {orderNumber}</p>
        <p><strong>Order Date:</strong> {orderDate}</p>
        <p><strong>Total Amount:</strong> ${totalAmount}</p>
        <p><strong>Estimated Delivery:</strong> {estimatedDelivery}</p>
        <p>You can track your order status at: {trackingUrl}</p>
        <p>If you have any questions, please contact our customer service team.</p>
        <p>Thank you for choosing us!</p>
      `,
      textBody: `
        Thank you for your order!
        
        Dear {customerName},
        
        We've received your order and are processing it now.
        
        Order Details:
        Order Number: {orderNumber}
        Order Date: {orderDate}
        Total Amount: ${totalAmount}
        Estimated Delivery: {estimatedDelivery}
        
        You can track your order status at: {trackingUrl}
        
        If you have any questions, please contact our customer service team.
        
        Thank you for choosing us!
      `,
      variables: ['customerName', 'orderNumber', 'orderDate', 'totalAmount', 'estimatedDelivery', 'trackingUrl'],
      category: 'order_confirmation'
    });

    // Shipping Notification Template
    this.emailTemplates.set('shipping_notification', {
      id: 'shipping_notification',
      name: 'Shipping Notification',
      subject: 'Your order has shipped! - Order #{orderNumber}',
      htmlBody: `
        <h2>Your order is on its way!</h2>
        <p>Dear {customerName},</p>
        <p>Great news! Your order has been shipped and is on its way to you.</p>
        <h3>Shipping Details:</h3>
        <p><strong>Order Number:</strong> {orderNumber}</p>
        <p><strong>Tracking Number:</strong> {trackingNumber}</p>
        <p><strong>Carrier:</strong> {carrier}</p>
        <p><strong>Estimated Delivery:</strong> {estimatedDelivery}</p>
        <p>Track your package: {trackingUrl}</p>
        <p>We'll notify you when your package is delivered.</p>
      `,
      textBody: `
        Your order is on its way!
        
        Dear {customerName},
        
        Great news! Your order has been shipped and is on its way to you.
        
        Shipping Details:
        Order Number: {orderNumber}
        Tracking Number: {trackingNumber}
        Carrier: {carrier}
        Estimated Delivery: {estimatedDelivery}
        
        Track your package: {trackingUrl}
        
        We'll notify you when your package is delivered.
      `,
      variables: ['customerName', 'orderNumber', 'trackingNumber', 'carrier', 'estimatedDelivery', 'trackingUrl'],
      category: 'shipping_notification'
    });

    // Delivery Confirmation Template
    this.emailTemplates.set('delivery_confirmation', {
      id: 'delivery_confirmation',
      name: 'Delivery Confirmation',
      subject: 'Your order has been delivered! - Order #{orderNumber}',
      htmlBody: `
        <h2>Your order has been delivered!</h2>
        <p>Dear {customerName},</p>
        <p>Your order has been successfully delivered to your address.</p>
        <h3>Delivery Details:</h3>
        <p><strong>Order Number:</strong> {orderNumber}</p>
        <p><strong>Delivery Date:</strong> {deliveryDate}</p>
        <p><strong>Delivery Address:</strong> {deliveryAddress}</p>
        <p>We hope you're happy with your purchase! If you have any issues or questions, please don't hesitate to contact us.</p>
        <p>Thank you for your business!</p>
      `,
      textBody: `
        Your order has been delivered!
        
        Dear {customerName},
        
        Your order has been successfully delivered to your address.
        
        Delivery Details:
        Order Number: {orderNumber}
        Delivery Date: {deliveryDate}
        Delivery Address: {deliveryAddress}
        
        We hope you're happy with your purchase! If you have any issues or questions, please don't hesitate to contact us.
        
        Thank you for your business!
      `,
      variables: ['customerName', 'orderNumber', 'deliveryDate', 'deliveryAddress'],
      category: 'delivery_confirmation'
    });

    // Return Processing Template
    this.emailTemplates.set('return_processing', {
      id: 'return_processing',
      name: 'Return Processing',
      subject: 'Return Request Update - Order #{orderNumber}',
      htmlBody: `
        <h2>Return Request Update</h2>
        <p>Dear {customerName},</p>
        <p>We've received your return request and are processing it.</p>
        <h3>Return Details:</h3>
        <p><strong>Order Number:</strong> {orderNumber}</p>
        <p><strong>Return Status:</strong> {returnStatus}</p>
        <p><strong>Return Reason:</strong> {returnReason}</p>
        <p><strong>Refund Amount:</strong> ${refundAmount}</p>
        <p>If you need to ship items back, please use the return label provided.</p>
        <p>We'll notify you once the return is processed and your refund is issued.</p>
      `,
      textBody: `
        Return Request Update
        
        Dear {customerName},
        
        We've received your return request and are processing it.
        
        Return Details:
        Order Number: {orderNumber}
        Return Status: {returnStatus}
        Return Reason: {returnReason}
        Refund Amount: ${refundAmount}
        
        If you need to ship items back, please use the return label provided.
        
        We'll notify you once the return is processed and your refund is issued.
      `,
      variables: ['customerName', 'orderNumber', 'returnStatus', 'returnReason', 'refundAmount'],
      category: 'return_processing'
    });
  }

  /**
   * Send email notification
   */
  async sendEmail(request: EmailRequest): Promise<boolean> {
    try {
      this.logger.info('Sending email', { to: request.to, templateId: request.templateId });

      const template = this.emailTemplates.get(request.templateId);
      if (!template) {
        throw new Error(`Email template not found: ${request.templateId}`);
      }

      // Replace variables in template
      const subject = this.replaceVariables(template.subject, request.variables);
      const htmlBody = this.replaceVariables(template.htmlBody, request.variables);
      const textBody = this.replaceVariables(template.textBody, request.variables);

      // In production, this would integrate with email service (SendGrid, AWS SES, etc.)
      const emailData = {
        to: request.to,
        subject,
        htmlBody,
        textBody,
        attachments: request.attachments || []
      };

      // Store email in database for tracking
      await this.storeEmailRecord(emailData, template.category);

      this.logger.info('Email sent successfully', { to: request.to, subject });
      return true;

    } catch (error) {
      this.logger.error('Error sending email', { request, error });
      return false;
    }
  }

  /**
   * Replace variables in template
   */
  private replaceVariables(template: string, variables: { [key: string]: string }): string {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
      result = result.replace(new RegExp(`{${key}}`, 'g'), value);
    }
    return result;
  }

  /**
   * Store email record in database
   */
  private async storeEmailRecord(emailData: any, category: string): Promise<void> {
    await prisma.emailNotification.create({
      data: {
        recipient: emailData.to,
        subject: emailData.subject,
        body: emailData.htmlBody,
        category,
        status: 'sent',
        sentAt: new Date()
      }
    });
  }

  /**
   * Send order confirmation email
   */
  async sendOrderConfirmation(orderId: string): Promise<boolean> {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          customer: true,
          items: {
            include: {
              product: true
            }
          }
        }
      });

      if (!order || !order.customer) {
        throw new Error(`Order or customer not found: ${orderId}`);
      }

      const variables = {
        customerName: order.customer.name,
        orderNumber: order.orderNumber,
        orderDate: order.createdAt.toLocaleDateString(),
        totalAmount: order.totalAmount.toFixed(2),
        estimatedDelivery: order.estimatedDelivery?.toLocaleDateString() || 'TBD',
        trackingUrl: `${process.env.FRONTEND_URL}/orders/${order.id}`
      };

      return await this.sendEmail({
        to: order.customer.email,
        templateId: 'order_confirmation',
        variables
      });

    } catch (error) {
      this.logger.error('Error sending order confirmation', { orderId, error });
      return false;
    }
  }

  /**
   * Send shipping notification email
   */
  async sendShippingNotification(orderId: string, trackingNumber: string, carrier: string): Promise<boolean> {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          customer: true
        }
      });

      if (!order || !order.customer) {
        throw new Error(`Order or customer not found: ${orderId}`);
      }

      const variables = {
        customerName: order.customer.name,
        orderNumber: order.orderNumber,
        trackingNumber,
        carrier,
        estimatedDelivery: order.estimatedDelivery?.toLocaleDateString() || 'TBD',
        trackingUrl: this.getTrackingUrl(carrier, trackingNumber)
      };

      return await this.sendEmail({
        to: order.customer.email,
        templateId: 'shipping_notification',
        variables
      });

    } catch (error) {
      this.logger.error('Error sending shipping notification', { orderId, error });
      return false;
    }
  }

  /**
   * Send delivery confirmation email
   */
  async sendDeliveryConfirmation(orderId: string): Promise<boolean> {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          customer: true
        }
      });

      if (!order || !order.customer) {
        throw new Error(`Order or customer not found: ${orderId}`);
      }

      const variables = {
        customerName: order.customer.name,
        orderNumber: order.orderNumber,
        deliveryDate: new Date().toLocaleDateString(),
        deliveryAddress: this.formatAddress(order.shippingAddress)
      };

      return await this.sendEmail({
        to: order.customer.email,
        templateId: 'delivery_confirmation',
        variables
      });

    } catch (error) {
      this.logger.error('Error sending delivery confirmation', { orderId, error });
      return false;
    }
  }

  /**
   * Create customer service ticket
   */
  async createCustomerServiceTicket(ticketData: Omit<CustomerServiceTicket, 'id' | 'createdAt' | 'updatedAt'>): Promise<CustomerServiceTicket> {
    try {
      const ticket = await prisma.customerServiceTicket.create({
        data: {
          orderId: ticketData.orderId,
          customerId: ticketData.customerId,
          subject: ticketData.subject,
          description: ticketData.description,
          priority: ticketData.priority,
          status: ticketData.status,
          category: ticketData.category,
          assignedTo: ticketData.assignedTo
        }
      });

      this.logger.info('Customer service ticket created', { ticketId: ticket.id });
      return ticket;

    } catch (error) {
      this.logger.error('Error creating customer service ticket', { ticketData, error });
      throw error;
    }
  }

  /**
   * Update customer service ticket
   */
  async updateCustomerServiceTicket(ticketId: string, updates: Partial<CustomerServiceTicket>): Promise<CustomerServiceTicket> {
    try {
      const ticket = await prisma.customerServiceTicket.update({
        where: { id: ticketId },
        data: {
          ...updates,
          updatedAt: new Date(),
          resolvedAt: updates.status === 'resolved' ? new Date() : undefined
        }
      });

      this.logger.info('Customer service ticket updated', { ticketId, status: ticket.status });
      return ticket;

    } catch (error) {
      this.logger.error('Error updating customer service ticket', { ticketId, updates, error });
      throw error;
    }
  }

  /**
   * Create return request
   */
  async createReturnRequest(returnData: Omit<ReturnRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<ReturnRequest> {
    try {
      const returnRequest = await prisma.returnRequest.create({
        data: {
          orderId: returnData.orderId,
          customerId: returnData.customerId,
          items: returnData.items,
          status: returnData.status,
          returnReason: returnData.returnReason,
          returnMethod: returnData.returnMethod,
          returnLabel: returnData.returnLabel,
          refundAmount: returnData.refundAmount
        }
      });

      this.logger.info('Return request created', { returnId: returnRequest.id });
      return returnRequest;

    } catch (error) {
      this.logger.error('Error creating return request', { returnData, error });
      throw error;
    }
  }

  /**
   * Process return request
   */
  async processReturnRequest(returnId: string, action: 'approve' | 'reject' | 'complete'): Promise<ReturnRequest> {
    try {
      const returnRequest = await prisma.returnRequest.findUnique({
        where: { id: returnId },
        include: {
          order: {
            include: {
              customer: true
            }
          }
        }
      });

      if (!returnRequest) {
        throw new Error(`Return request not found: ${returnId}`);
      }

      let status: ReturnRequest['status'];
      let refundAmount: number | undefined;

      switch (action) {
        case 'approve':
          status = 'approved';
          // Calculate refund amount based on items
          refundAmount = this.calculateRefundAmount(returnRequest.items, returnRequest.order);
          break;
        case 'reject':
          status = 'rejected';
          break;
        case 'complete':
          status = 'completed';
          refundAmount = returnRequest.refundAmount;
          break;
        default:
          throw new Error(`Invalid action: ${action}`);
      }

      const updatedReturn = await prisma.returnRequest.update({
        where: { id: returnId },
        data: {
          status,
          refundAmount,
          updatedAt: new Date()
        }
      });

      // Send notification to customer
      if (returnRequest.order?.customer) {
        await this.sendEmail({
          to: returnRequest.order.customer.email,
          templateId: 'return_processing',
          variables: {
            customerName: returnRequest.order.customer.name,
            orderNumber: returnRequest.order.orderNumber,
            returnStatus: status,
            returnReason: returnRequest.returnReason,
            refundAmount: refundAmount?.toFixed(2) || '0.00'
          }
        });
      }

      this.logger.info('Return request processed', { returnId, action, status });
      return updatedReturn;

    } catch (error) {
      this.logger.error('Error processing return request', { returnId, action, error });
      throw error;
    }
  }

  /**
   * Calculate refund amount for return items
   */
  private calculateRefundAmount(items: ReturnRequest['items'], order: any): number {
    let totalRefund = 0;
    
    for (const returnItem of items) {
      const orderItem = order.items.find((item: any) => item.product.sku === returnItem.sku);
      if (orderItem) {
        const itemRefund = (orderItem.unitPrice * returnItem.quantity);
        // Apply condition-based refund (damaged items might get partial refund)
        const refundPercentage = returnItem.condition === 'damaged' ? 0.5 : 1.0;
        totalRefund += itemRefund * refundPercentage;
      }
    }

    return totalRefund;
  }

  /**
   * Get tracking URL for carrier
   */
  private getTrackingUrl(carrier: string, trackingNumber: string): string {
    const trackingUrls: { [key: string]: string } = {
      'UPS': `https://www.ups.com/track?tracknum=${trackingNumber}`,
      'FedEx': `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`,
      'USPS': `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
      'DHL': `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`
    };

    return trackingUrls[carrier] || `${process.env.FRONTEND_URL}/tracking/${trackingNumber}`;
  }

  /**
   * Format address for display
   */
  private formatAddress(address: any): string {
    if (!address) return 'N/A';
    
    const parts = [
      address.address1,
      address.address2,
      address.city,
      address.state,
      address.postalCode,
      address.country
    ].filter(Boolean);

    return parts.join(', ');
  }

  /**
   * Get customer service tickets
   */
  async getCustomerServiceTickets(tenantId: string, filters?: {
    status?: string;
    priority?: string;
    category?: string;
    assignedTo?: string;
  }): Promise<CustomerServiceTicket[]> {
    try {
      const where: any = { tenantId };

      if (filters?.status) where.status = filters.status;
      if (filters?.priority) where.priority = filters.priority;
      if (filters?.category) where.category = filters.category;
      if (filters?.assignedTo) where.assignedTo = filters.assignedTo;

      const tickets = await prisma.customerServiceTicket.findMany({
        where,
        orderBy: {
          createdAt: 'desc'
        }
      });

      return tickets;

    } catch (error) {
      this.logger.error('Error getting customer service tickets', { tenantId, filters, error });
      throw error;
    }
  }

  /**
   * Get return requests
   */
  async getReturnRequests(tenantId: string, filters?: {
    status?: string;
    orderId?: string;
    customerId?: string;
  }): Promise<ReturnRequest[]> {
    try {
      const where: any = { tenantId };

      if (filters?.status) where.status = filters.status;
      if (filters?.orderId) where.orderId = filters.orderId;
      if (filters?.customerId) where.customerId = filters.customerId;

      const returns = await prisma.returnRequest.findMany({
        where,
        orderBy: {
          createdAt: 'desc'
        }
      });

      return returns;

    } catch (error) {
      this.logger.error('Error getting return requests', { tenantId, filters, error });
      throw error;
    }
  }
} 