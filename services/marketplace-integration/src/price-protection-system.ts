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

export interface PriceProtectionRule {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  marketplaceId: string;
  productId?: string;
  category?: string;
  brand?: string;
  ruleType: 'map_protection' | 'msrp_protection' | 'cost_protection' | 'competitor_protection';
  minPrice?: number;
  maxPrice?: number;
  competitorThreshold?: number; // Percentage below competitor price
  action: 'alert' | 'auto_adjust' | 'pause_listing';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PriceViolation {
  id: string;
  tenantId: string;
  productId: string;
  marketplaceId: string;
  listingId: string;
  currentPrice: number;
  violationType: 'below_map' | 'below_cost' | 'above_msrp' | 'competitor_undercut';
  thresholdPrice: number;
  competitorPrice?: number;
  competitorName?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'ignored';
  detectedAt: Date;
  resolvedAt?: Date;
}

export interface CompetitorPrice {
  id: string;
  tenantId: string;
  productId: string;
  marketplaceId: string;
  competitorName: string;
  competitorPrice: number;
  currency: string;
  lastUpdated: Date;
}

export interface PriceUpdate {
  id: string;
  tenantId: string;
  productId: string;
  marketplaceId: string;
  listingId: string;
  oldPrice: number;
  newPrice: number;
  reason: 'map_violation' | 'cost_protection' | 'competitor_response' | 'manual_adjustment';
  triggeredBy: string;
  appliedAt: Date;
}

export class PriceProtectionSystem {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('PriceProtectionSystem');
  }

  /**
   * Monitor prices and detect violations
   */
  async monitorPrices(tenantId: string): Promise<PriceViolation[]> {
    try {
      this.logger.info('Starting price monitoring', { tenantId });

      const violations: PriceViolation[] = [];

      // Get active listings
      const listings = await prisma.marketplaceListing.findMany({
        where: {
          tenantId,
          status: 'active'
        },
        include: {
          product: true,
          marketplace: true
        }
      });

      for (const listing of listings) {
        try {
          // Get applicable price protection rules
          const rules = await this.getApplicableRules(tenantId, listing);
          
          for (const rule of rules) {
            const violation = await this.checkPriceViolation(listing, rule);
            if (violation) {
              violations.push(violation);
            }
          }

        } catch (error) {
          this.logger.error('Failed to check listing for violations', { 
            listingId: listing.id, 
            error 
          });
        }
      }

      // Store violations
      await this.storeViolations(violations);

      this.logger.info('Price monitoring completed', { 
        tenantId, 
        violationCount: violations.length 
      });

      return violations;

    } catch (error) {
      this.logger.error('Price monitoring failed', { tenantId, error });
      throw error;
    }
  }

  /**
   * Get applicable price protection rules for a listing
   */
  private async getApplicableRules(tenantId: string, listing: any): Promise<PriceProtectionRule[]> {
    try {
      const rules = await prisma.priceProtectionRule.findMany({
        where: {
          tenantId,
          isActive: true,
          marketplaceId: listing.marketplaceId,
          OR: [
            { productId: listing.productId },
            { 
              AND: [
                { category: listing.product.category },
                { productId: null }
              ]
            },
            { 
              AND: [
                { brand: listing.product.brand },
                { productId: null },
                { category: null }
              ]
            }
          ]
        }
      });

      return rules as PriceProtectionRule[];

    } catch (error) {
      this.logger.error('Failed to get applicable rules', { tenantId, listingId: listing.id, error });
      return [];
    }
  }

  /**
   * Check for price violations against a rule
   */
  private async checkPriceViolation(listing: any, rule: PriceProtectionRule): Promise<PriceViolation | null> {
    try {
      const currentPrice = listing.price;
      let violation: PriceViolation | null = null;

      switch (rule.ruleType) {
        case 'map_protection':
          violation = await this.checkMAPViolation(listing, rule, currentPrice);
          break;

        case 'msrp_protection':
          violation = await this.checkMSRPViolation(listing, rule, currentPrice);
          break;

        case 'cost_protection':
          violation = await this.checkCostViolation(listing, rule, currentPrice);
          break;

        case 'competitor_protection':
          violation = await this.checkCompetitorViolation(listing, rule, currentPrice);
          break;
      }

      return violation;

    } catch (error) {
      this.logger.error('Failed to check price violation', { 
        listingId: listing.id, 
        ruleId: rule.id, 
        error 
      });
      return null;
    }
  }

  /**
   * Check MAP (Minimum Advertised Price) violation
   */
  private async checkMAPViolation(listing: any, rule: PriceProtectionRule, currentPrice: number): Promise<PriceViolation | null> {
    if (!rule.minPrice || currentPrice >= rule.minPrice) {
      return null;
    }

    return {
      id: `violation_${Date.now()}`,
      tenantId: listing.tenantId,
      productId: listing.productId,
      marketplaceId: listing.marketplaceId,
      listingId: listing.id,
      currentPrice,
      violationType: 'below_map',
      thresholdPrice: rule.minPrice,
      severity: this.calculateViolationSeverity(currentPrice, rule.minPrice),
      status: 'active',
      detectedAt: new Date()
    };
  }

  /**
   * Check MSRP violation
   */
  private async checkMSRPViolation(listing: any, rule: PriceProtectionRule, currentPrice: number): Promise<PriceViolation | null> {
    if (!rule.maxPrice || currentPrice <= rule.maxPrice) {
      return null;
    }

    return {
      id: `violation_${Date.now()}`,
      tenantId: listing.tenantId,
      productId: listing.productId,
      marketplaceId: listing.marketplaceId,
      listingId: listing.id,
      currentPrice,
      violationType: 'above_msrp',
      thresholdPrice: rule.maxPrice,
      severity: this.calculateViolationSeverity(currentPrice, rule.maxPrice),
      status: 'active',
      detectedAt: new Date()
    };
  }

  /**
   * Check cost violation
   */
  private async checkCostViolation(listing: any, rule: PriceProtectionRule, currentPrice: number): Promise<PriceViolation | null> {
    // Get product cost from vendor mappings
    const vendorMapping = await prisma.vendorProductMapping.findFirst({
      where: {
        tenantId: listing.tenantId,
        masterProductId: listing.productId,
        isPreferred: true
      }
    });

    if (!vendorMapping || !rule.minPrice || currentPrice >= rule.minPrice) {
      return null;
    }

    return {
      id: `violation_${Date.now()}`,
      tenantId: listing.tenantId,
      productId: listing.productId,
      marketplaceId: listing.marketplaceId,
      listingId: listing.id,
      currentPrice,
      violationType: 'below_cost',
      thresholdPrice: rule.minPrice,
      severity: this.calculateViolationSeverity(currentPrice, rule.minPrice),
      status: 'active',
      detectedAt: new Date()
    };
  }

  /**
   * Check competitor price violation
   */
  private async checkCompetitorViolation(listing: any, rule: PriceProtectionRule, currentPrice: number): Promise<PriceViolation | null> {
    if (!rule.competitorThreshold) {
      return null;
    }

    // Get competitor prices
    const competitorPrices = await this.getCompetitorPrices(listing.tenantId, listing.productId, listing.marketplaceId);
    
    if (competitorPrices.length === 0) {
      return null;
    }

    // Find lowest competitor price
    const lowestCompetitor = competitorPrices.reduce((lowest, current) => 
      current.competitorPrice < lowest.competitorPrice ? current : lowest
    );

    const threshold = lowestCompetitor.competitorPrice * (1 - rule.competitorThreshold / 100);

    if (currentPrice >= threshold) {
      return null;
    }

    return {
      id: `violation_${Date.now()}`,
      tenantId: listing.tenantId,
      productId: listing.productId,
      marketplaceId: listing.marketplaceId,
      listingId: listing.id,
      currentPrice,
      violationType: 'competitor_undercut',
      thresholdPrice: threshold,
      competitorPrice: lowestCompetitor.competitorPrice,
      competitorName: lowestCompetitor.competitorName,
      severity: this.calculateViolationSeverity(currentPrice, threshold),
      status: 'active',
      detectedAt: new Date()
    };
  }

  /**
   * Calculate violation severity
   */
  private calculateViolationSeverity(currentPrice: number, thresholdPrice: number): PriceViolation['severity'] {
    const percentage = Math.abs((currentPrice - thresholdPrice) / thresholdPrice) * 100;

    if (percentage >= 20) return 'critical';
    if (percentage >= 10) return 'high';
    if (percentage >= 5) return 'medium';
    return 'low';
  }

  /**
   * Get competitor prices for a product
   */
  private async getCompetitorPrices(tenantId: string, productId: string, marketplaceId: string): Promise<CompetitorPrice[]> {
    try {
      const prices = await prisma.competitorPrice.findMany({
        where: {
          tenantId,
          productId,
          marketplaceId
        },
        orderBy: {
          lastUpdated: 'desc'
        }
      });

      return prices as CompetitorPrice[];

    } catch (error) {
      this.logger.error('Failed to get competitor prices', { tenantId, productId, marketplaceId, error });
      return [];
    }
  }

  /**
   * Store price violations
   */
  private async storeViolations(violations: PriceViolation[]): Promise<void> {
    try {
      for (const violation of violations) {
        await prisma.priceViolation.create({
          data: {
            id: violation.id,
            tenantId: violation.tenantId,
            productId: violation.productId,
            marketplaceId: violation.marketplaceId,
            listingId: violation.listingId,
            currentPrice: violation.currentPrice,
            violationType: violation.violationType,
            thresholdPrice: violation.thresholdPrice,
            competitorPrice: violation.competitorPrice,
            competitorName: violation.competitorName,
            severity: violation.severity,
            status: violation.status,
            detectedAt: violation.detectedAt
          }
        });
      }

      this.logger.info('Price violations stored', { violationCount: violations.length });

    } catch (error) {
      this.logger.error('Failed to store price violations', { error });
    }
  }

  /**
   * Automatically adjust prices based on violations
   */
  async autoAdjustPrices(tenantId: string): Promise<PriceUpdate[]> {
    try {
      this.logger.info('Starting automatic price adjustments', { tenantId });

      const updates: PriceUpdate[] = [];

      // Get active violations that require auto-adjustment
      const violations = await prisma.priceViolation.findMany({
        where: {
          tenantId,
          status: 'active',
          rule: {
            action: 'auto_adjust'
          }
        },
        include: {
          rule: true,
          listing: true
        }
      });

      for (const violation of violations) {
        try {
          const update = await this.adjustPriceForViolation(violation);
          if (update) {
            updates.push(update);
          }
        } catch (error) {
          this.logger.error('Failed to adjust price for violation', { 
            violationId: violation.id, 
            error 
          });
        }
      }

      this.logger.info('Automatic price adjustments completed', { 
        tenantId, 
        updateCount: updates.length 
      });

      return updates;

    } catch (error) {
      this.logger.error('Automatic price adjustments failed', { tenantId, error });
      throw error;
    }
  }

  /**
   * Adjust price for a specific violation
   */
  private async adjustPriceForViolation(violation: any): Promise<PriceUpdate | null> {
    try {
      const listing = violation.listing;
      const rule = violation.rule;
      const oldPrice = listing.price;
      let newPrice = oldPrice;
      let reason: PriceUpdate['reason'] = 'manual_adjustment';

      // Calculate new price based on violation type
      switch (violation.violationType) {
        case 'below_map':
          newPrice = rule.minPrice || oldPrice;
          reason = 'map_violation';
          break;

        case 'above_msrp':
          newPrice = rule.maxPrice || oldPrice;
          reason = 'manual_adjustment';
          break;

        case 'below_cost':
          newPrice = rule.minPrice || oldPrice;
          reason = 'cost_protection';
          break;

        case 'competitor_undercut':
          if (violation.competitorPrice) {
            newPrice = violation.competitorPrice * 0.95; // 5% below competitor
            reason = 'competitor_response';
          }
          break;
      }

      // Only update if price actually changed
      if (newPrice === oldPrice) {
        return null;
      }

      // Update listing price
      await prisma.marketplaceListing.update({
        where: { id: listing.id },
        data: { price: newPrice }
      });

      // Create price update record
      const priceUpdate: PriceUpdate = {
        id: `update_${Date.now()}`,
        tenantId: violation.tenantId,
        productId: violation.productId,
        marketplaceId: violation.marketplaceId,
        listingId: violation.listingId,
        oldPrice,
        newPrice,
        reason,
        triggeredBy: 'price_protection_system',
        appliedAt: new Date()
      };

      await prisma.priceUpdate.create({
        data: {
          id: priceUpdate.id,
          tenantId: priceUpdate.tenantId,
          productId: priceUpdate.productId,
          marketplaceId: priceUpdate.marketplaceId,
          listingId: priceUpdate.listingId,
          oldPrice: priceUpdate.oldPrice,
          newPrice: priceUpdate.newPrice,
          reason: priceUpdate.reason,
          triggeredBy: priceUpdate.triggeredBy,
          appliedAt: priceUpdate.appliedAt
        }
      });

      // Resolve violation
      await prisma.priceViolation.update({
        where: { id: violation.id },
        data: {
          status: 'resolved',
          resolvedAt: new Date()
        }
      });

      this.logger.info('Price adjusted for violation', { 
        violationId: violation.id, 
        oldPrice, 
        newPrice 
      });

      return priceUpdate;

    } catch (error) {
      this.logger.error('Failed to adjust price for violation', { violationId: violation.id, error });
      return null;
    }
  }

  /**
   * Create price protection rule
   */
  async createPriceProtectionRule(ruleData: Omit<PriceProtectionRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<PriceProtectionRule> {
    try {
      const rule = await prisma.priceProtectionRule.create({
        data: {
          tenantId: ruleData.tenantId,
          name: ruleData.name,
          description: ruleData.description,
          marketplaceId: ruleData.marketplaceId,
          productId: ruleData.productId,
          category: ruleData.category,
          brand: ruleData.brand,
          ruleType: ruleData.ruleType,
          minPrice: ruleData.minPrice,
          maxPrice: ruleData.maxPrice,
          competitorThreshold: ruleData.competitorThreshold,
          action: ruleData.action,
          isActive: ruleData.isActive
        }
      });

      this.logger.info('Price protection rule created', { ruleId: rule.id });
      return rule as PriceProtectionRule;

    } catch (error) {
      this.logger.error('Failed to create price protection rule', { ruleData, error });
      throw error;
    }
  }

  /**
   * Update price protection rule
   */
  async updatePriceProtectionRule(ruleId: string, updates: Partial<PriceProtectionRule>): Promise<PriceProtectionRule> {
    try {
      const rule = await prisma.priceProtectionRule.update({
        where: { id: ruleId },
        data: updates
      });

      this.logger.info('Price protection rule updated', { ruleId });
      return rule as PriceProtectionRule;

    } catch (error) {
      this.logger.error('Failed to update price protection rule', { ruleId, error });
      throw error;
    }
  }

  /**
   * Get price protection rules
   */
  async getPriceProtectionRules(tenantId: string, filters?: {
    marketplaceId?: string;
    productId?: string;
    ruleType?: string;
    isActive?: boolean;
  }): Promise<PriceProtectionRule[]> {
    try {
      const where: any = { tenantId };

      if (filters?.marketplaceId) where.marketplaceId = filters.marketplaceId;
      if (filters?.productId) where.productId = filters.productId;
      if (filters?.ruleType) where.ruleType = filters.ruleType;
      if (filters?.isActive !== undefined) where.isActive = filters.isActive;

      const rules = await prisma.priceProtectionRule.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });

      return rules as PriceProtectionRule[];

    } catch (error) {
      this.logger.error('Failed to get price protection rules', { tenantId, error });
      return [];
    }
  }

  /**
   * Get price violations
   */
  async getPriceViolations(tenantId: string, filters?: {
    status?: string;
    severity?: string;
    violationType?: string;
  }): Promise<PriceViolation[]> {
    try {
      const where: any = { tenantId };

      if (filters?.status) where.status = filters.status;
      if (filters?.severity) where.severity = filters.severity;
      if (filters?.violationType) where.violationType = filters.violationType;

      const violations = await prisma.priceViolation.findMany({
        where,
        orderBy: { detectedAt: 'desc' }
      });

      return violations as PriceViolation[];

    } catch (error) {
      this.logger.error('Failed to get price violations', { tenantId, error });
      return [];
    }
  }

  /**
   * Get price update history
   */
  async getPriceUpdateHistory(tenantId: string, filters?: {
    productId?: string;
    marketplaceId?: string;
    reason?: string;
  }): Promise<PriceUpdate[]> {
    try {
      const where: any = { tenantId };

      if (filters?.productId) where.productId = filters.productId;
      if (filters?.marketplaceId) where.marketplaceId = filters.marketplaceId;
      if (filters?.reason) where.reason = filters.reason;

      const updates = await prisma.priceUpdate.findMany({
        where,
        orderBy: { appliedAt: 'desc' }
      });

      return updates as PriceUpdate[];

    } catch (error) {
      this.logger.error('Failed to get price update history', { tenantId, error });
      return [];
    }
  }

  /**
   * Resolve price violation
   */
  async resolveViolation(violationId: string, action: 'resolve' | 'ignore'): Promise<void> {
    try {
      await prisma.priceViolation.update({
        where: { id: violationId },
        data: {
          status: action === 'resolve' ? 'resolved' : 'ignored',
          resolvedAt: new Date()
        }
      });

      this.logger.info('Price violation resolved', { violationId, action });

    } catch (error) {
      this.logger.error('Failed to resolve price violation', { violationId, error });
      throw error;
    }
  }
} 