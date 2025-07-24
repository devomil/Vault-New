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

export interface MarketplaceAnalysis {
  marketplaceId: string;
  marketplaceListingId?: string;
  sellerRank?: number;
  salesVelocity?: number;
  competitionLevel?: 'low' | 'medium' | 'high';
  listingRestrictions?: any;
  fulfillmentRequirements?: any;
  priceVolatility?: number;
  marketDemandScore?: number;
}

export interface VendorProductMapping {
  vendorId: string;
  vendorSku?: string;
  vendorCost?: number;
  vendorPrice?: number;
  vendorQuantity?: number;
  dropshipFee?: number;
  shippingCost?: number;
  markupPercentage?: number;
  listingPercentage?: number;
}

export interface ProfitabilityScenario {
  costPerUnit: number;
  sellingPrice: number;
  profitPerUnit: number;
  estimatedVolume: number;
  totalProfit: number;
  paybackPeriod: number;
}

export interface ProfitabilityAnalysis {
  warehouse: ProfitabilityScenario;
  dropship: ProfitabilityScenario;
  difference: number;
  recommendation: 'warehouse' | 'dropship';
}

export interface DecisionAnalysis {
  marketDemandScore: number;
  profitabilityScore: ProfitabilityAnalysis;
  riskScore: number;
  operationalScore: number;
  aiConfig: PurchasingAIConfig;
}

export interface PurchaseRecommendation {
  decision: 'warehouse_stock' | 'dropship' | 'hybrid';
  confidenceScore: number;
  reasoning: string;
  profitabilityAnalysis: ProfitabilityAnalysis;
  recommendedQuantity: number;
  expectedROI: number;
  paybackPeriod: number;
}

export interface PurchasingAIConfig {
  thresholds: {
    marketDemand: number;
    profitabilityMultiplier: number;
    maxRisk: number;
    minOperational: number;
  };
  weights: {
    marketDemand: number;
    profitability: number;
    risk: number;
    operational: number;
  };
  rules: {
    maxWarehouseInvestment: number;
    minROI: number;
    maxPaybackPeriod: number;
    preferredVendors: string[];
  };
}

export class PurchasingAIDecisionEngine {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('PurchasingAIDecisionEngine');
  }

  /**
   * Analyze product for purchasing decision
   */
  async analyzeProductForPurchase(
    masterProductId: string,
    tenantId: string
  ): Promise<PurchaseRecommendation> {
    try {
      // Gather all relevant data
      const marketplaceData = await this.getMarketplaceAnalysis(masterProductId, tenantId);
      const vendorData = await this.getVendorData(masterProductId, tenantId);
      const historicalData = await this.getHistoricalPerformance(masterProductId, tenantId);
      const aiConfig = await this.getAIConfig(tenantId);

      // Calculate key metrics
      const marketDemandScore = this.calculateMarketDemand(marketplaceData);
      const profitabilityScore = this.calculateProfitability(vendorData, marketplaceData);
      const riskScore = this.calculateRiskScore(marketplaceData, historicalData);
      const operationalScore = this.calculateOperationalScore(vendorData, marketplaceData);

      // Generate recommendation
      const recommendation = this.generateRecommendation({
        marketDemandScore,
        profitabilityScore,
        riskScore,
        operationalScore,
        aiConfig
      });

      // Store decision for learning
      await this.storeDecision(masterProductId, tenantId, recommendation);

      return recommendation;
    } catch (error) {
      this.logger.error('Error analyzing product for purchase', { masterProductId, tenantId, error });
      throw error;
    }
  }

  /**
   * Get marketplace analysis data
   */
  private async getMarketplaceAnalysis(masterProductId: string, tenantId: string): Promise<MarketplaceAnalysis[]> {
    try {
      const analysis = await prisma.marketplaceProductAnalysis.findMany({
        where: {
          tenantId,
          masterProductId
        },
        include: {
          marketplace: true
        }
      });

      return analysis.map(item => ({
        marketplaceId: String(item['marketplaceId']),
        marketplaceListingId: item['marketplaceListingId'] ? String(item['marketplaceListingId']) : undefined,
        sellerRank: item['sellerRank'] ? Number(item['sellerRank']) : undefined,
        salesVelocity: item['salesVelocity'] ? Number(item['salesVelocity']) : undefined,
        competitionLevel: item['competitionLevel'] as 'low' | 'medium' | 'high' || undefined,
        listingRestrictions: item['listingRestrictions'],
        fulfillmentRequirements: item['fulfillmentRequirements'],
        priceVolatility: item['priceVolatility'] ? Number(item['priceVolatility']) : undefined,
        marketDemandScore: item['marketDemandScore'] ? Number(item['marketDemandScore']) : undefined
      }));
    } catch (error) {
      this.logger.error('Error getting marketplace analysis', { masterProductId, tenantId, error });
      return [];
    }
  }

  /**
   * Get vendor data for the product
   */
  private async getVendorData(masterProductId: string, tenantId: string): Promise<VendorProductMapping[]> {
    try {
      const mappings = await prisma.vendorProductMapping.findMany({
        where: {
          tenantId,
          productId: masterProductId
        },
        include: {
          vendor: true
        }
      });

      return mappings.map(mapping => ({
        vendorId: String(mapping['vendorId']),
        vendorSku: mapping['vendorSku'] ? String(mapping['vendorSku']) : undefined,
        vendorCost: mapping['vendorCost'] ? Number(mapping['vendorCost']) : undefined,
        vendorPrice: mapping['vendorPrice'] ? Number(mapping['vendorPrice']) : undefined,
        vendorQuantity: mapping['vendorQuantity'] ? Number(mapping['vendorQuantity']) : undefined,
        dropshipFee: mapping['dropshipFee'] ? Number(mapping['dropshipFee']) : undefined,
        shippingCost: mapping['shippingCost'] ? Number(mapping['shippingCost']) : undefined,
        markupPercentage: mapping['markupPercentage'] ? Number(mapping['markupPercentage']) : undefined,
        listingPercentage: mapping['listingPercentage'] ? Number(mapping['listingPercentage']) : undefined
      }));
    } catch (error) {
      this.logger.error('Error getting vendor data', { masterProductId, tenantId, error });
      return [];
    }
  }

  /**
   * Get historical performance data
   */
  private async getHistoricalPerformance(masterProductId: string, tenantId: string): Promise<any[]> {
    try {
      const feedback = await prisma.purchasingAIFeedback.findMany({
        where: {
          tenantId,
          decision: {
            masterProductId
          }
        },
        include: {
          decision: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 10
      });

      return feedback.map(item => ({
        actualOutcome: item.actualOutcome,
        actualProfit: item.actualProfit ? Number(item.actualProfit) : undefined,
        actualQuantitySold: item.actualQuantitySold || undefined,
        feedbackRating: item.feedbackRating || undefined,
        decisionType: item.decision.decisionType
      }));
    } catch (error) {
      this.logger.error('Error getting historical performance', { masterProductId, tenantId, error });
      return [];
    }
  }

  /**
   * Get AI configuration for tenant
   */
  private async getAIConfig(tenantId: string): Promise<PurchasingAIConfig> {
    try {
      const configs = await prisma.purchasingAIConfig.findMany({
        where: { tenantId }
      });

      const defaultConfig: PurchasingAIConfig = {
        thresholds: {
          marketDemand: 0.7,
          profitabilityMultiplier: 1.5,
          maxRisk: 0.6,
          minOperational: 0.8
        },
        weights: {
          marketDemand: 0.3,
          profitability: 0.4,
          risk: 0.2,
          operational: 0.1
        },
        rules: {
          maxWarehouseInvestment: 10000,
          minROI: 25,
          maxPaybackPeriod: 6,
          preferredVendors: []
        }
      };

      // Merge with stored configs
      for (const config of configs) {
        const configData = config.configData as any;
        switch (config.configType) {
          case 'thresholds':
            defaultConfig.thresholds = { ...defaultConfig.thresholds, ...configData };
            break;
          case 'weights':
            defaultConfig.weights = { ...defaultConfig.weights, ...configData };
            break;
          case 'rules':
            defaultConfig.rules = { ...defaultConfig.rules, ...configData };
            break;
        }
      }

      return defaultConfig;
    } catch (error) {
      this.logger.error('Error getting AI config', { tenantId, error });
      return {
        thresholds: {
          marketDemand: 0.7,
          profitabilityMultiplier: 1.5,
          maxRisk: 0.6,
          minOperational: 0.8
        },
        weights: {
          marketDemand: 0.3,
          profitability: 0.4,
          risk: 0.2,
          operational: 0.1
        },
        rules: {
          maxWarehouseInvestment: 10000,
          minROI: 25,
          maxPaybackPeriod: 6,
          preferredVendors: []
        }
      };
    }
  }

  /**
   * Calculate market demand score
   */
  private calculateMarketDemand(marketplaceData: MarketplaceAnalysis[]): number {
    if (marketplaceData.length === 0) return 0.5;

    let totalScore = 0;
    let weightSum = 0;

    for (const data of marketplaceData) {
      // Seller rank scoring (lower rank = higher demand)
      const rankScore = this.normalizeSellerRank(data.sellerRank);
      
      // Sales velocity scoring
      const velocityScore = this.normalizeSalesVelocity(data.salesVelocity);
      
      // Competition scoring (lower competition = higher demand)
      const competitionScore = this.getCompetitionScore(data.competitionLevel);
      
      // Market demand score
      const marketScore = data.marketDemandScore || 0.5;

      // Weighted average
      const weight = this.getMarketplaceWeight(data.marketplaceId);
      totalScore += (rankScore + velocityScore + competitionScore + marketScore) * weight;
      weightSum += weight;
    }

    return totalScore / weightSum;
  }

  /**
   * Calculate profitability analysis
   */
  private calculateProfitability(
    vendorData: VendorProductMapping[],
    marketplaceData: MarketplaceAnalysis[]
  ): ProfitabilityAnalysis {
    const warehouseScenario = this.calculateWarehouseProfitability(vendorData, marketplaceData);
    const dropshipScenario = this.calculateDropshipProfitability(vendorData, marketplaceData);

    return {
      warehouse: warehouseScenario,
      dropship: dropshipScenario,
      difference: warehouseScenario.totalProfit - dropshipScenario.totalProfit,
      recommendation: warehouseScenario.totalProfit > dropshipScenario.totalProfit ? 'warehouse' : 'dropship'
    };
  }

  /**
   * Calculate warehouse profitability scenario
   */
  private calculateWarehouseProfitability(
    vendorData: VendorProductMapping[],
    marketplaceData: MarketplaceAnalysis[]
  ): ProfitabilityScenario {
    // Get optimal vendor for bulk purchase
    const optimalVendor = this.findOptimalWarehouseVendor(vendorData);
    
    if (!optimalVendor) {
      return {
        costPerUnit: 0,
        sellingPrice: 0,
        profitPerUnit: 0,
        estimatedVolume: 0,
        totalProfit: 0,
        paybackPeriod: 0
      };
    }

    // Calculate bulk pricing (assume 10% discount for bulk)
    const bulkCost = (optimalVendor.vendorCost || 0) * 0.9;
    const shippingCost = optimalVendor.shippingCost || 0;
    const storageCost = 2; // $2 per unit storage cost
    const handlingCost = 1; // $1 per unit handling cost
    
    // Calculate selling price based on marketplace data
    const sellingPrice = this.calculateOptimalSellingPrice(marketplaceData);
    
    // Calculate profit
    const totalCost = bulkCost + shippingCost + storageCost + handlingCost;
    const profitPerUnit = sellingPrice - totalCost;
    
    // Estimate sales volume
    const estimatedVolume = this.estimateSalesVolume(marketplaceData);
    const totalProfit = profitPerUnit * estimatedVolume;

    return {
      costPerUnit: totalCost,
      sellingPrice,
      profitPerUnit,
      estimatedVolume,
      totalProfit,
      paybackPeriod: this.calculatePaybackPeriod(totalCost * estimatedVolume, totalProfit)
    };
  }

  /**
   * Calculate dropship profitability scenario
   */
  private calculateDropshipProfitability(
    vendorData: VendorProductMapping[],
    marketplaceData: MarketplaceAnalysis[]
  ): ProfitabilityScenario {
    // Use dropship vendor (usually higher cost)
    const dropshipVendor = this.findDropshipVendor(vendorData);
    
    if (!dropshipVendor) {
      return {
        costPerUnit: 0,
        sellingPrice: 0,
        profitPerUnit: 0,
        estimatedVolume: 0,
        totalProfit: 0,
        paybackPeriod: 0
      };
    }

    const dropshipCost = dropshipVendor.vendorCost || 0;
    const dropshipFee = dropshipVendor.dropshipFee || 0;
    const sellingPrice = this.calculateOptimalSellingPrice(marketplaceData);
    
    const totalCost = dropshipCost + dropshipFee;
    const profitPerUnit = sellingPrice - totalCost;
    
    const estimatedVolume = this.estimateSalesVolume(marketplaceData);
    const totalProfit = profitPerUnit * estimatedVolume;

    return {
      costPerUnit: totalCost,
      sellingPrice,
      profitPerUnit,
      estimatedVolume,
      totalProfit,
      paybackPeriod: 0 // No upfront investment
    };
  }

  /**
   * Calculate risk score
   */
  private calculateRiskScore(
    marketplaceData: MarketplaceAnalysis[],
    historicalData: any[]
  ): number {
    let riskScore = 0;
    
    // Price volatility risk
    const avgVolatility = marketplaceData.reduce((sum, data) => sum + (data.priceVolatility || 0), 0) / marketplaceData.length;
    riskScore += avgVolatility * 0.3;
    
    // Competition risk
    const highCompetitionCount = marketplaceData.filter(data => data.competitionLevel === 'high').length;
    riskScore += (highCompetitionCount / marketplaceData.length) * 0.2;
    
    // Listing restrictions risk
    const hasRestrictions = marketplaceData.some(data => data.listingRestrictions && Object.keys(data.listingRestrictions).length > 0);
    riskScore += hasRestrictions ? 0.2 : 0;
    
    // Historical performance risk
    if (historicalData.length > 0) {
      const avgHistoricalProfit = historicalData.reduce((sum, data) => sum + (data.actualProfit || 0), 0) / historicalData.length;
      riskScore += avgHistoricalProfit < 0 ? 0.3 : 0;
    }
    
    return Math.min(riskScore, 1.0);
  }

  /**
   * Calculate operational score
   */
  private calculateOperationalScore(
    vendorData: VendorProductMapping[],
    marketplaceData: MarketplaceAnalysis[]
  ): number {
    let score = 0.5; // Base score

    // Vendor availability
    if (vendorData.length > 0) {
      score += 0.2;
    }

    // Inventory availability
    const hasInventory = vendorData.some(vendor => (vendor.vendorQuantity || 0) > 0);
    if (hasInventory) {
      score += 0.2;
    }

    // Marketplace presence
    if (marketplaceData.length > 0) {
      score += 0.1;
    }

    return Math.min(score, 1.0);
  }

  /**
   * Generate purchase recommendation
   */
  private generateRecommendation(analysis: DecisionAnalysis): PurchaseRecommendation {
    const { marketDemandScore, profitabilityScore, riskScore, operationalScore, aiConfig } = analysis;
    
    // Calculate confidence score
    const confidenceScore = this.calculateConfidenceScore(analysis);
    
    // Apply AI thresholds
    const thresholds = aiConfig.thresholds;
    
    let decision: 'warehouse_stock' | 'dropship' | 'hybrid' = 'dropship';
    let reasoning: string[] = [];
    
    // Market demand check
    if (marketDemandScore >= thresholds.marketDemand) {
      reasoning.push(`Strong market demand (${(marketDemandScore * 100).toFixed(1)}%)`);
    } else {
      reasoning.push(`Weak market demand (${(marketDemandScore * 100).toFixed(1)}%)`);
    }
    
    // Profitability check
    if (profitabilityScore.warehouse.totalProfit > profitabilityScore.dropship.totalProfit * thresholds.profitabilityMultiplier) {
      reasoning.push(`Warehouse profit $${profitabilityScore.warehouse.totalProfit.toFixed(2)} vs dropship $${profitabilityScore.dropship.totalProfit.toFixed(2)}`);
      decision = 'warehouse_stock';
    } else {
      reasoning.push(`Dropship more profitable: $${profitabilityScore.dropship.totalProfit.toFixed(2)} vs warehouse $${profitabilityScore.warehouse.totalProfit.toFixed(2)}`);
    }
    
    // Risk check
    if (riskScore > thresholds.maxRisk) {
      reasoning.push(`High risk score (${(riskScore * 100).toFixed(1)}%) - consider dropship`);
      if (decision === 'warehouse_stock') {
        decision = 'hybrid';
      }
    }
    
    // Operational check
    if (operationalScore < thresholds.minOperational) {
      reasoning.push(`Operational challenges - recommend dropship`);
      decision = 'dropship';
    }
    
    return {
      decision,
      confidenceScore,
      reasoning: reasoning.join('; '),
      profitabilityAnalysis: profitabilityScore,
      recommendedQuantity: this.calculateRecommendedQuantity(analysis),
      expectedROI: this.calculateExpectedROI(analysis),
      paybackPeriod: profitabilityScore.warehouse.paybackPeriod
    };
  }

  /**
   * Store decision for learning
   */
  private async storeDecision(
    masterProductId: string,
    tenantId: string,
    recommendation: PurchaseRecommendation
  ): Promise<void> {
    try {
      await prisma.purchasingAIDecision.create({
        data: {
          tenantId,
          masterProductId,
          decisionType: recommendation.decision,
          confidenceScore: recommendation.confidenceScore,
          reasoning: recommendation.reasoning,
          expectedProfitWarehouse: recommendation.profitabilityAnalysis.warehouse.totalProfit,
          expectedProfitDropship: recommendation.profitabilityAnalysis.dropship.totalProfit,
          recommendedQuantity: recommendation.recommendedQuantity
        }
      });
    } catch (error) {
      this.logger.error('Error storing decision', { masterProductId, tenantId, error });
    }
  }

  // Helper methods
  private normalizeSellerRank(rank?: number): number {
    if (!rank) return 0.5;
    const maxRank = 1000000;
    return Math.max(0, (maxRank - rank) / maxRank);
  }

  private normalizeSalesVelocity(velocity?: number): number {
    if (!velocity) return 0.5;
    const maxVelocity = 100;
    return Math.min(1, velocity / maxVelocity);
  }

  private getCompetitionScore(level?: 'low' | 'medium' | 'high'): number {
    switch (level) {
      case 'low': return 0.8;
      case 'medium': return 0.5;
      case 'high': return 0.2;
      default: return 0.5;
    }
  }

  private getMarketplaceWeight(marketplaceId: string): number {
    // Weight marketplaces by importance
    const weights: { [key: string]: number } = {
      'amazon': 0.5,
      'walmart': 0.3,
      'ebay': 0.2
    };
    return weights[marketplaceId] || 0.1;
  }

  private findOptimalWarehouseVendor(vendorData: VendorProductMapping[]): VendorProductMapping | null {
    return vendorData
      .filter(vendor => vendor.vendorCost && vendor.vendorQuantity && vendor.vendorQuantity > 100)
      .sort((a, b) => (a.vendorCost || 0) - (b.vendorCost || 0))[0] || null;
  }

  private findDropshipVendor(vendorData: VendorProductMapping[]): VendorProductMapping | null {
    return vendorData
      .filter(vendor => vendor.dropshipFee)
      .sort((a, b) => (a.vendorCost || 0) - (b.vendorCost || 0))[0] || vendorData[0] || null;
  }

  private calculateOptimalSellingPrice(marketplaceData: MarketplaceAnalysis[]): number {
    // Calculate average selling price from marketplace data
    const prices = marketplaceData
      .filter(data => data.marketDemandScore && data.marketDemandScore > 0.5)
      .map(data => data.marketDemandScore || 0);
    
    if (prices.length === 0) return 50; // Default price
    return prices.reduce((sum, price) => sum + price, 0) / prices.length * 100;
  }

  private estimateSalesVolume(marketplaceData: MarketplaceAnalysis[]): number {
    // Estimate sales volume based on seller rank and market demand
    const avgRank = marketplaceData.reduce((sum, data) => sum + (data.sellerRank || 50000), 0) / marketplaceData.length;
    const avgDemand = marketplaceData.reduce((sum, data) => sum + (data.marketDemandScore || 0.5), 0) / marketplaceData.length;
    
    // Convert rank to estimated monthly sales
    const monthlySales = Math.max(10, 1000000 / avgRank);
    return Math.floor(monthlySales * avgDemand);
  }

  private calculatePaybackPeriod(investment: number, monthlyProfit: number): number {
    if (monthlyProfit <= 0) return 0;
    return investment / monthlyProfit;
  }

  private calculateConfidenceScore(analysis: DecisionAnalysis): number {
    const { marketDemandScore, riskScore, operationalScore } = analysis;
    
    // Higher confidence with more data and better scores
    let confidence = 0.5;
    
    if (marketDemandScore > 0.7) confidence += 0.2;
    if (riskScore < 0.4) confidence += 0.2;
    if (operationalScore > 0.8) confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }

  private calculateRecommendedQuantity(analysis: DecisionAnalysis): number {
    const { profitabilityScore } = analysis;
    
    if (profitabilityScore.recommendation === 'warehouse_stock') {
      return Math.floor(profitabilityScore.warehouse.estimatedVolume * 0.8); // 80% of estimated volume
    }
    
    return 0; // No warehouse stock for dropship
  }

  private calculateExpectedROI(analysis: DecisionAnalysis): number {
    const { profitabilityScore } = analysis;
    
    if (profitabilityScore.recommendation === 'warehouse_stock') {
      const investment = profitabilityScore.warehouse.costPerUnit * profitabilityScore.warehouse.estimatedVolume;
      const profit = profitabilityScore.warehouse.totalProfit;
      return investment > 0 ? (profit / investment) * 100 : 0;
    }
    
    return 0; // No investment for dropship
  }
} 