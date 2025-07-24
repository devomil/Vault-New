import { Router } from 'express';
import { UserSourcingRulesEngine } from './user-sourcing-rules-engine';
import { PurchasingAIDecisionEngine } from './purchasing-ai-decision-engine';
import { prisma } from '@vault/shared-database';

const router = Router();
const sourcingEngine = new UserSourcingRulesEngine();
const purchasingAI = new PurchasingAIDecisionEngine();

// Middleware to validate tenant context
const validateTenant = (req: any, res: any, next: any) => {
  if (!req.tenantContext) {
    return res.status(401).json({ error: 'Tenant context required' });
  }
  next();
};

// ============================================================================
// SOURCING RULES API ENDPOINTS
// ============================================================================

/**
 * GET /api/v1/sourcing-rules
 * Get all sourcing rules for the tenant
 */
router.get('/sourcing-rules', validateTenant, async (req: any, res: any) => {
  try {
    const rules = await sourcingEngine.getSourcingRules(req.tenantContext.tenantId);
    res.json({ success: true, data: rules });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get sourcing rules' 
    });
  }
});

/**
 * POST /api/v1/sourcing-rules
 * Create a new sourcing rule
 */
router.post('/sourcing-rules', validateTenant, async (req: any, res: any) => {
  try {
    const { name, type, priority, enabled, conditions, actions } = req.body;

    if (!name || !type) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and type are required' 
      });
    }

    const rule = await sourcingEngine.createSourcingRule({
      tenantId: req.tenantContext.tenantId,
      name,
      type,
      priority: priority || 0,
      enabled: enabled !== false,
      conditions: conditions || [],
      actions: actions || []
    });

    res.status(201).json({ success: true, data: rule });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create sourcing rule' 
    });
  }
});

/**
 * PUT /api/v1/sourcing-rules/:id
 * Update an existing sourcing rule
 */
router.put('/sourcing-rules/:id', validateTenant, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const rule = await sourcingEngine.updateSourcingRule(id, updates);
    res.json({ success: true, data: rule });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update sourcing rule' 
    });
  }
});

/**
 * DELETE /api/v1/sourcing-rules/:id
 * Delete a sourcing rule
 */
router.delete('/sourcing-rules/:id', validateTenant, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    await sourcingEngine.deleteSourcingRule(id);
    res.json({ success: true, message: 'Sourcing rule deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to delete sourcing rule' 
    });
  }
});

/**
 * POST /api/v1/sourcing-rules/test
 * Test sourcing rules for a product
 */
router.post('/sourcing-rules/test', validateTenant, async (req: any, res: any) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ 
        success: false, 
        error: 'Product ID and quantity are required' 
      });
    }

    const result = await sourcingEngine.testSourcingRules(
      req.tenantContext.tenantId,
      productId,
      quantity
    );

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to test sourcing rules' 
    });
  }
});

// ============================================================================
// PURCHASING AI API ENDPOINTS
// ============================================================================

/**
 * POST /api/v1/purchasing-ai/analyze
 * Analyze product for purchasing decision
 */
router.post('/purchasing-ai/analyze', validateTenant, async (req: any, res: any) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Product ID is required' 
      });
    }

    const recommendation = await purchasingAI.analyzeProductForPurchase(
      productId,
      req.tenantContext.tenantId
    );

    res.json({ success: true, data: recommendation });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to analyze product' 
    });
  }
});

/**
 * GET /api/v1/purchasing-ai/decisions
 * Get AI decisions for the tenant
 */
router.get('/purchasing-ai/decisions', validateTenant, async (req: any, res: any) => {
  try {
    const { limit = 50, offset = 0, decisionType } = req.query;

    const where: any = {
      tenantId: req.tenantContext.tenantId
    };

    if (decisionType) {
      where.decisionType = decisionType;
    }

    const decisions = await prisma.purchasingAIDecision.findMany({
      where,
      include: {
        product: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: Number(limit),
      skip: Number(offset)
    });

    const total = await prisma.purchasingAIDecision.count({ where });

    res.json({ 
      success: true, 
      data: decisions,
      pagination: {
        total,
        limit: Number(limit),
        offset: Number(offset)
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get AI decisions' 
    });
  }
});

/**
 * POST /api/v1/purchasing-ai/feedback
 * Submit feedback for AI decision
 */
router.post('/purchasing-ai/feedback', validateTenant, async (req: any, res: any) => {
  try {
    const { decisionId, actualOutcome, actualProfit, actualQuantitySold, feedbackRating, feedbackNotes } = req.body;

    if (!decisionId || !actualOutcome) {
      return res.status(400).json({ 
        success: false, 
        error: 'Decision ID and actual outcome are required' 
      });
    }

    const feedback = await prisma.purchasingAIFeedback.create({
      data: {
        tenantId: req.tenantContext.tenantId,
        decisionId,
        actualOutcome,
        actualProfit: actualProfit ? Number(actualProfit) : null,
        actualQuantitySold: actualQuantitySold ? Number(actualQuantitySold) : null,
        feedbackRating: feedbackRating ? Number(feedbackRating) : null,
        feedbackNotes
      }
    });

    res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to submit feedback' 
    });
  }
});

/**
 * GET /api/v1/purchasing-ai/config
 * Get AI configuration for tenant
 */
router.get('/purchasing-ai/config', validateTenant, async (req: any, res: any) => {
  try {
    const configs = await prisma.purchasingAIConfig.findMany({
      where: { tenantId: req.tenantContext.tenantId }
    });

    const config = {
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
    for (const storedConfig of configs) {
      const configData = storedConfig['configData'] as any;
      switch (storedConfig['configType']) {
        case 'thresholds':
          config.thresholds = { ...config.thresholds, ...configData };
          break;
        case 'weights':
          config.weights = { ...config.weights, ...configData };
          break;
        case 'rules':
          config.rules = { ...config.rules, ...configData };
          break;
      }
    }

    res.json({ success: true, data: config });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get AI config' 
    });
  }
});

/**
 * PUT /api/v1/purchasing-ai/config
 * Update AI configuration for tenant
 */
router.put('/purchasing-ai/config', validateTenant, async (req: any, res: any) => {
  try {
    const { thresholds, weights, rules } = req.body;

    const updates = [];
    
    if (thresholds) {
      updates.push(
        prisma.purchasingAIConfig.upsert({
          where: {
            tenantId_configType: {
              tenantId: req.tenantContext.tenantId,
              configType: 'thresholds'
            }
          },
          update: { configData: thresholds },
          create: {
            tenantId: req.tenantContext.tenantId,
            configType: 'thresholds',
            configData: thresholds
          }
        })
      );
    }

    if (weights) {
      updates.push(
        prisma.purchasingAIConfig.upsert({
          where: {
            tenantId_configType: {
              tenantId: req.tenantContext.tenantId,
              configType: 'weights'
            }
          },
          update: { configData: weights },
          create: {
            tenantId: req.tenantContext.tenantId,
            configType: 'weights',
            configData: weights
          }
        })
      );
    }

    if (rules) {
      updates.push(
        prisma.purchasingAIConfig.upsert({
          where: {
            tenantId_configType: {
              tenantId: req.tenantContext.tenantId,
              configType: 'rules'
            }
          },
          update: { configData: rules },
          create: {
            tenantId: req.tenantContext.tenantId,
            configType: 'rules',
            configData: rules
          }
        })
      );
    }

    await Promise.all(updates);

    res.json({ success: true, message: 'AI configuration updated successfully' });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update AI config' 
    });
  }
});

// ============================================================================
// VENDOR PRODUCT MAPPINGS API ENDPOINTS
// ============================================================================

/**
 * GET /api/v1/vendor-mappings
 * Get vendor product mappings for tenant
 */
router.get('/vendor-mappings', validateTenant, async (req: any, res: any) => {
  try {
    const { productId, vendorId } = req.query;

    const where: any = {
      tenantId: req.tenantContext.tenantId
    };

    if (productId) where.productId = productId;
    if (vendorId) where.vendorId = vendorId;

    const mappings = await prisma.vendorProductMapping.findMany({
      where,
      include: {
        product: true,
        vendor: true
      }
    });

    res.json({ success: true, data: mappings });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get vendor mappings' 
    });
  }
});

/**
 * POST /api/v1/vendor-mappings
 * Create vendor product mapping
 */
router.post('/vendor-mappings', validateTenant, async (req: any, res: any) => {
  try {
    const { productId, vendorId, vendorSku, vendorCost, vendorPrice, vendorQuantity, dropshipFee, shippingCost, markupPercentage, listingPercentage } = req.body;

    if (!productId || !vendorId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Product ID and vendor ID are required' 
      });
    }

    const mapping = await prisma.vendorProductMapping.create({
      data: {
        tenantId: req.tenantContext.tenantId,
        productId,
        vendorId,
        vendorSku,
        vendorCost: vendorCost ? Number(vendorCost) : null,
        vendorPrice: vendorPrice ? Number(vendorPrice) : null,
        vendorQuantity: vendorQuantity ? Number(vendorQuantity) : null,
        dropshipFee: dropshipFee ? Number(dropshipFee) : null,
        shippingCost: shippingCost ? Number(shippingCost) : null,
        markupPercentage: markupPercentage ? Number(markupPercentage) : null,
        listingPercentage: listingPercentage ? Number(listingPercentage) : 100.0
      },
      include: {
        product: true,
        vendor: true
      }
    });

    res.status(201).json({ success: true, data: mapping });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create vendor mapping' 
    });
  }
});

/**
 * PUT /api/v1/vendor-mappings/:id
 * Update vendor product mapping
 */
router.put('/vendor-mappings/:id', validateTenant, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Convert numeric fields
    const numericFields = ['vendorCost', 'vendorPrice', 'vendorQuantity', 'dropshipFee', 'shippingCost', 'markupPercentage', 'listingPercentage'];
    for (const field of numericFields) {
      if (updates[field] !== undefined) {
        updates[field] = updates[field] ? Number(updates[field]) : null;
      }
    }

    const mapping = await prisma.vendorProductMapping.update({
      where: { id },
      data: updates,
      include: {
        product: true,
        vendor: true
      }
    });

    res.json({ success: true, data: mapping });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update vendor mapping' 
    });
  }
});

/**
 * DELETE /api/v1/vendor-mappings/:id
 * Delete vendor product mapping
 */
router.delete('/vendor-mappings/:id', validateTenant, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    await prisma.vendorProductMapping.delete({ where: { id } });
    res.json({ success: true, message: 'Vendor mapping deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to delete vendor mapping' 
    });
  }
});

// ============================================================================
// AUTOMATION SCHEDULES API ENDPOINTS
// ============================================================================

/**
 * GET /api/v1/automation-schedules
 * Get automation schedules for tenant
 */
router.get('/automation-schedules', validateTenant, async (req: any, res: any) => {
  try {
    const schedules = await prisma.automationSchedule.findMany({
      where: { tenantId: req.tenantContext.tenantId },
      orderBy: { priority: 'desc' }
    });

    res.json({ success: true, data: schedules });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get automation schedules' 
    });
  }
});

/**
 * POST /api/v1/automation-schedules
 * Create automation schedule
 */
router.post('/automation-schedules', validateTenant, async (req: any, res: any) => {
  try {
    const { name, type, scheduleType, scheduleConfig, dependencies, enabled } = req.body;

    if (!name || !type || !scheduleType) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, type, and schedule type are required' 
      });
    }

    const schedule = await prisma.automationSchedule.create({
      data: {
        tenantId: req.tenantContext.tenantId,
        name,
        type,
        scheduleType,
        scheduleConfig,
        dependencies,
        enabled: enabled !== false
      }
    });

    res.status(201).json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create automation schedule' 
    });
  }
});

/**
 * PUT /api/v1/automation-schedules/:id
 * Update automation schedule
 */
router.put('/automation-schedules/:id', validateTenant, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const schedule = await prisma.automationSchedule.update({
      where: { id },
      data: updates
    });

    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update automation schedule' 
    });
  }
});

/**
 * DELETE /api/v1/automation-schedules/:id
 * Delete automation schedule
 */
router.delete('/automation-schedules/:id', validateTenant, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    await prisma.automationSchedule.delete({ where: { id } });
    res.json({ success: true, message: 'Automation schedule deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to delete automation schedule' 
    });
  }
});

export default router; 