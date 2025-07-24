import { prisma } from '@vault/shared-database';
import { Logger } from '@vault/shared/middleware';

export interface SourcingRule {
  id: string;
  tenantId: string;
  name: string;
  type: 'cost_based' | 'percentage_based' | 'inventory_limit' | 'risk_distribution';
  priority: number;
  enabled: boolean;
  conditions: SourcingCondition[];
  actions: SourcingAction[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SourcingCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in';
  value: any;
}

export interface SourcingAction {
  type: 'allocate_vendor' | 'set_quantity' | 'set_percentage' | 'set_cost_limit';
  vendorId?: string;
  quantity?: number;
  percentage?: number;
  costLimit?: number;
}

export interface VendorAllocation {
  vendorId: string;
  vendorName: string;
  quantity: number;
  percentage: number;
  cost: number;
  priority: number;
}

export interface SourcingResult {
  productId: string;
  productSku: string;
  productName: string;
  totalQuantity: number;
  allocations: VendorAllocation[];
  totalCost: number;
  averageCost: number;
  ruleApplied: string;
  confidence: number;
}

export class UserSourcingRulesEngine {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('UserSourcingRulesEngine');
  }

  /**
   * Get all sourcing rules for a tenant
   */
  async getSourcingRules(tenantId: string): Promise<SourcingRule[]> {
    try {
      const rules = await prisma.pricingRule.findMany({
        where: {
          tenantId,
          type: 'sourcing_rule',
          status: 'active'
        },
        orderBy: {
          priority: 'desc'
        }
      });

      return rules.map(rule => ({
        id: rule.id,
        tenantId: rule.tenantId,
        name: rule.name,
        type: rule.conditions?.type || 'cost_based',
        priority: rule.priority,
        enabled: rule.status === 'active',
        conditions: rule.conditions?.conditions || [],
        actions: rule.actions?.actions || [],
        createdAt: rule.createdAt,
        updatedAt: rule.updatedAt
      }));
    } catch (error) {
      this.logger.error('Error getting sourcing rules', { tenantId, error });
      throw error;
    }
  }

  /**
   * Create a new sourcing rule
   */
  async createSourcingRule(rule: Omit<SourcingRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<SourcingRule> {
    try {
      const newRule = await prisma.pricingRule.create({
        data: {
          tenantId: rule.tenantId,
          name: rule.name,
          type: 'sourcing_rule',
          status: rule.enabled ? 'active' : 'inactive',
          priority: rule.priority,
          conditions: {
            type: rule.type,
            conditions: rule.conditions
          },
          actions: {
            actions: rule.actions
          }
        }
      });

      return {
        id: newRule.id,
        tenantId: newRule.tenantId,
        name: newRule.name,
        type: rule.type,
        priority: newRule.priority,
        enabled: newRule.status === 'active',
        conditions: rule.conditions,
        actions: rule.actions,
        createdAt: newRule.createdAt,
        updatedAt: newRule.updatedAt
      };
    } catch (error) {
      this.logger.error('Error creating sourcing rule', { rule, error });
      throw error;
    }
  }

  /**
   * Update an existing sourcing rule
   */
  async updateSourcingRule(id: string, updates: Partial<SourcingRule>): Promise<SourcingRule> {
    try {
      const updatedRule = await prisma.pricingRule.update({
        where: { id },
        data: {
          name: updates.name,
          status: updates.enabled ? 'active' : 'inactive',
          priority: updates.priority,
          conditions: updates.conditions ? {
            type: updates.type,
            conditions: updates.conditions
          } : undefined,
          actions: updates.actions ? {
            actions: updates.actions
          } : undefined
        }
      });

      return {
        id: updatedRule.id,
        tenantId: updatedRule.tenantId,
        name: updatedRule.name,
        type: updates.type || 'cost_based',
        priority: updatedRule.priority,
        enabled: updatedRule.status === 'active',
        conditions: updates.conditions || [],
        actions: updates.actions || [],
        createdAt: updatedRule.createdAt,
        updatedAt: updatedRule.updatedAt
      };
    } catch (error) {
      this.logger.error('Error updating sourcing rule', { id, updates, error });
      throw error;
    }
  }

  /**
   * Delete a sourcing rule
   */
  async deleteSourcingRule(id: string): Promise<void> {
    try {
      await prisma.pricingRule.delete({
        where: { id }
      });
    } catch (error) {
      this.logger.error('Error deleting sourcing rule', { id, error });
      throw error;
    }
  }

  /**
   * Execute sourcing rules for a product
   */
  async executeSourcingRules(
    tenantId: string,
    productId: string,
    requiredQuantity: number
  ): Promise<SourcingResult> {
    try {
      // Get product information
      const product = await prisma.product.findUnique({
        where: { id: productId },
        include: {
          vendorProductMappings: {
            include: {
              vendor: true
            }
          }
        }
      });

      if (!product) {
        throw new Error(`Product not found: ${productId}`);
      }

      // Get all sourcing rules for the tenant
      const rules = await this.getSourcingRules(tenantId);
      const enabledRules = rules.filter(rule => rule.enabled);

      // Find the first applicable rule
      let applicableRule: SourcingRule | null = null;
      for (const rule of enabledRules) {
        if (this.evaluateConditions(rule.conditions, product)) {
          applicableRule = rule;
          break;
        }
      }

      if (!applicableRule) {
        // Use default cost-based sourcing
        return this.executeCostBasedSourcing(product, requiredQuantity);
      }

      // Execute the applicable rule
      switch (applicableRule.type) {
        case 'cost_based':
          return this.executeCostBasedSourcing(product, requiredQuantity);
        case 'percentage_based':
          return this.executePercentageBasedSourcing(product, requiredQuantity, applicableRule);
        case 'inventory_limit':
          return this.executeInventoryLimitSourcing(product, requiredQuantity, applicableRule);
        case 'risk_distribution':
          return this.executeRiskDistributionSourcing(product, requiredQuantity, applicableRule);
        default:
          return this.executeCostBasedSourcing(product, requiredQuantity);
      }
    } catch (error) {
      this.logger.error('Error executing sourcing rules', { tenantId, productId, requiredQuantity, error });
      throw error;
    }
  }

  /**
   * Cost-based sourcing algorithm
   */
  private async executeCostBasedSourcing(product: any, requiredQuantity: number): Promise<SourcingResult> {
    const vendorMappings = product.vendorProductMappings
      .filter((mapping: any) => mapping.vendorCost && mapping.vendorQuantity >= requiredQuantity)
      .sort((a: any, b: any) => Number(a.vendorCost) - Number(b.vendorCost));

    if (vendorMappings.length === 0) {
      throw new Error(`No vendors available for product: ${product.sku}`);
    }

    const bestVendor = vendorMappings[0];
    const totalCost = Number(bestVendor.vendorCost) * requiredQuantity;

    return {
      productId: product.id,
      productSku: product.sku,
      productName: product.name,
      totalQuantity: requiredQuantity,
      allocations: [{
        vendorId: bestVendor.vendorId,
        vendorName: bestVendor.vendor.name,
        quantity: requiredQuantity,
        percentage: 100,
        cost: Number(bestVendor.vendorCost),
        priority: 1
      }],
      totalCost,
      averageCost: Number(bestVendor.vendorCost),
      ruleApplied: 'cost_based',
      confidence: 0.95
    };
  }

  /**
   * Percentage-based sourcing algorithm
   */
  private async executePercentageBasedSourcing(
    product: any,
    requiredQuantity: number,
    rule: SourcingRule
  ): Promise<SourcingResult> {
    const allocations: VendorAllocation[] = [];
    let remainingQuantity = requiredQuantity;

    for (const action of rule.actions) {
      if (action.type === 'allocate_vendor' && action.vendorId && action.percentage) {
        const vendorMapping = product.vendorProductMappings.find(
          (mapping: any) => mapping.vendorId === action.vendorId
        );

        if (vendorMapping && vendorMapping.vendorQuantity >= remainingQuantity) {
          const quantity = Math.floor((action.percentage / 100) * requiredQuantity);
          if (quantity > 0) {
            allocations.push({
              vendorId: action.vendorId,
              vendorName: vendorMapping.vendor.name,
              quantity,
              percentage: action.percentage,
              cost: Number(vendorMapping.vendorCost),
              priority: allocations.length + 1
            });
            remainingQuantity -= quantity;
          }
        }
      }
    }

    if (allocations.length === 0) {
      return this.executeCostBasedSourcing(product, requiredQuantity);
    }

    const totalCost = allocations.reduce((sum, allocation) => 
      sum + (allocation.cost * allocation.quantity), 0
    );

    return {
      productId: product.id,
      productSku: product.sku,
      productName: product.name,
      totalQuantity: requiredQuantity - remainingQuantity,
      allocations,
      totalCost,
      averageCost: totalCost / (requiredQuantity - remainingQuantity),
      ruleApplied: 'percentage_based',
      confidence: 0.85
    };
  }

  /**
   * Inventory limit sourcing algorithm
   */
  private async executeInventoryLimitSourcing(
    product: any,
    requiredQuantity: number,
    rule: SourcingRule
  ): Promise<SourcingResult> {
    const allocations: VendorAllocation[] = [];
    let remainingQuantity = requiredQuantity;

    for (const action of rule.actions) {
      if (action.type === 'allocate_vendor' && action.vendorId && action.quantity) {
        const vendorMapping = product.vendorProductMappings.find(
          (mapping: any) => mapping.vendorId === action.vendorId
        );

        if (vendorMapping) {
          const availableQuantity = Math.min(action.quantity, vendorMapping.vendorQuantity);
          const quantity = Math.min(availableQuantity, remainingQuantity);
          
          if (quantity > 0) {
            allocations.push({
              vendorId: action.vendorId,
              vendorName: vendorMapping.vendor.name,
              quantity,
              percentage: (quantity / requiredQuantity) * 100,
              cost: Number(vendorMapping.vendorCost),
              priority: allocations.length + 1
            });
            remainingQuantity -= quantity;
          }
        }
      }
    }

    if (allocations.length === 0) {
      return this.executeCostBasedSourcing(product, requiredQuantity);
    }

    const totalCost = allocations.reduce((sum, allocation) => 
      sum + (allocation.cost * allocation.quantity), 0
    );

    return {
      productId: product.id,
      productSku: product.sku,
      productName: product.name,
      totalQuantity: requiredQuantity - remainingQuantity,
      allocations,
      totalCost,
      averageCost: totalCost / (requiredQuantity - remainingQuantity),
      ruleApplied: 'inventory_limit',
      confidence: 0.80
    };
  }

  /**
   * Risk distribution sourcing algorithm
   */
  private async executeRiskDistributionSourcing(
    product: any,
    requiredQuantity: number,
    rule: SourcingRule
  ): Promise<SourcingResult> {
    const vendorMappings = product.vendorProductMappings
      .filter((mapping: any) => mapping.vendorCost && mapping.vendorQuantity > 0)
      .sort((a: any, b: any) => Number(a.vendorCost) - Number(b.vendorCost));

    if (vendorMappings.length === 0) {
      throw new Error(`No vendors available for product: ${product.sku}`);
    }

    const allocations: VendorAllocation[] = [];
    let remainingQuantity = requiredQuantity;

    // Distribute across multiple vendors to reduce risk
    const maxVendors = Math.min(3, vendorMappings.length);
    const quantityPerVendor = Math.floor(requiredQuantity / maxVendors);

    for (let i = 0; i < maxVendors && remainingQuantity > 0; i++) {
      const vendorMapping = vendorMappings[i];
      const quantity = Math.min(quantityPerVendor, remainingQuantity, vendorMapping.vendorQuantity);
      
      if (quantity > 0) {
        allocations.push({
          vendorId: vendorMapping.vendorId,
          vendorName: vendorMapping.vendor.name,
          quantity,
          percentage: (quantity / requiredQuantity) * 100,
          cost: Number(vendorMapping.vendorCost),
          priority: i + 1
        });
        remainingQuantity -= quantity;
      }
    }

    const totalCost = allocations.reduce((sum, allocation) => 
      sum + (allocation.cost * allocation.quantity), 0
    );

    return {
      productId: product.id,
      productSku: product.sku,
      productName: product.name,
      totalQuantity: requiredQuantity - remainingQuantity,
      allocations,
      totalCost,
      averageCost: totalCost / (requiredQuantity - remainingQuantity),
      ruleApplied: 'risk_distribution',
      confidence: 0.90
    };
  }

  /**
   * Evaluate sourcing rule conditions
   */
  private evaluateConditions(conditions: SourcingCondition[], product: any): boolean {
    if (conditions.length === 0) {
      return true;
    }

    return conditions.every(condition => {
      const fieldValue = this.getFieldValue(product, condition.field);
      
      switch (condition.operator) {
        case 'equals':
          return fieldValue === condition.value;
        case 'not_equals':
          return fieldValue !== condition.value;
        case 'greater_than':
          return Number(fieldValue) > Number(condition.value);
        case 'less_than':
          return Number(fieldValue) < Number(condition.value);
        case 'contains':
          return String(fieldValue).includes(String(condition.value));
        case 'in':
          return Array.isArray(condition.value) && condition.value.includes(fieldValue);
        default:
          return false;
      }
    });
  }

  /**
   * Get field value from product object
   */
  private getFieldValue(product: any, field: string): any {
    const fieldPath = field.split('.');
    let value = product;
    
    for (const path of fieldPath) {
      if (value && typeof value === 'object' && path in value) {
        value = value[path];
      } else {
        return undefined;
      }
    }
    
    return value;
  }

  /**
   * Test sourcing rules for a product
   */
  async testSourcingRules(
    tenantId: string,
    productId: string,
    quantity: number
  ): Promise<{
    rules: SourcingRule[];
    applicableRule: SourcingRule | null;
    result: SourcingResult | null;
    error?: string;
  }> {
    try {
      const rules = await this.getSourcingRules(tenantId);
      const result = await this.executeSourcingRules(tenantId, productId, quantity);
      
      const applicableRule = rules.find(rule => rule.name === result.ruleApplied) || null;

      return {
        rules,
        applicableRule,
        result
      };
    } catch (error) {
      return {
        rules: [],
        applicableRule: null,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
} 