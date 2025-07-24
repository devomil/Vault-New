import { Router } from 'express';
import { PriceProtectionSystem } from './price-protection-system';

const router = Router();
const priceProtection = new PriceProtectionSystem();

// Middleware to validate tenant context
const validateTenant = (req: any, res: any, next: any) => {
  if (!req.tenantContext) {
    return res.status(401).json({ error: 'Tenant context required' });
  }
  next();
};

/**
 * POST /api/v1/price-protection/monitor
 * Monitor prices and detect violations
 */
router.post('/price-protection/monitor', validateTenant, async (req: any, res: any) => {
  try {
    const violations = await priceProtection.monitorPrices(req.tenantContext.tenantId);

    res.json({
      success: true,
      data: violations,
      message: `Detected ${violations.length} price violations`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to monitor prices'
    });
  }
});

/**
 * POST /api/v1/price-protection/auto-adjust
 * Automatically adjust prices based on violations
 */
router.post('/price-protection/auto-adjust', validateTenant, async (req: any, res: any) => {
  try {
    const updates = await priceProtection.autoAdjustPrices(req.tenantContext.tenantId);

    res.json({
      success: true,
      data: updates,
      message: `Applied ${updates.length} price adjustments`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to auto-adjust prices'
    });
  }
});

/**
 * POST /api/v1/price-protection/rules
 * Create price protection rule
 */
router.post('/price-protection/rules', validateTenant, async (req: any, res: any) => {
  try {
    const {
      name,
      description,
      marketplaceId,
      productId,
      category,
      brand,
      ruleType,
      minPrice,
      maxPrice,
      competitorThreshold,
      action,
      isActive = true
    } = req.body;

    if (!name || !marketplaceId || !ruleType || !action) {
      return res.status(400).json({
        success: false,
        error: 'Name, marketplace ID, rule type, and action are required'
      });
    }

    const rule = await priceProtection.createPriceProtectionRule({
      tenantId: req.tenantContext.tenantId,
      name,
      description,
      marketplaceId,
      productId,
      category,
      brand,
      ruleType,
      minPrice,
      maxPrice,
      competitorThreshold,
      action,
      isActive
    });

    res.status(201).json({
      success: true,
      data: rule,
      message: 'Price protection rule created successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create price protection rule'
    });
  }
});

/**
 * GET /api/v1/price-protection/rules
 * Get price protection rules
 */
router.get('/price-protection/rules', validateTenant, async (req: any, res: any) => {
  try {
    const { marketplaceId, productId, ruleType, isActive } = req.query;

    const filters: any = {};
    if (marketplaceId) filters.marketplaceId = marketplaceId as string;
    if (productId) filters.productId = productId as string;
    if (ruleType) filters.ruleType = ruleType as string;
    if (isActive !== undefined) filters.isActive = isActive === 'true';

    const rules = await priceProtection.getPriceProtectionRules(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: rules
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get price protection rules'
    });
  }
});

/**
 * PUT /api/v1/price-protection/rules/:ruleId
 * Update price protection rule
 */
router.put('/price-protection/rules/:ruleId', validateTenant, async (req: any, res: any) => {
  try {
    const { ruleId } = req.params;
    const updates = req.body;

    const rule = await priceProtection.updatePriceProtectionRule(ruleId, updates);

    res.json({
      success: true,
      data: rule,
      message: 'Price protection rule updated successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update price protection rule'
    });
  }
});

/**
 * GET /api/v1/price-protection/violations
 * Get price violations
 */
router.get('/price-protection/violations', validateTenant, async (req: any, res: any) => {
  try {
    const { status, severity, violationType } = req.query;

    const filters: any = {};
    if (status) filters.status = status as string;
    if (severity) filters.severity = severity as string;
    if (violationType) filters.violationType = violationType as string;

    const violations = await priceProtection.getPriceViolations(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: violations
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get price violations'
    });
  }
});

/**
 * PUT /api/v1/price-protection/violations/:violationId/resolve
 * Resolve price violation
 */
router.put('/price-protection/violations/:violationId/resolve', validateTenant, async (req: any, res: any) => {
  try {
    const { violationId } = req.params;
    const { action = 'resolve' } = req.body;

    await priceProtection.resolveViolation(violationId, action);

    res.json({
      success: true,
      message: `Price violation ${action === 'resolve' ? 'resolved' : 'ignored'} successfully`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to resolve price violation'
    });
  }
});

/**
 * GET /api/v1/price-protection/updates
 * Get price update history
 */
router.get('/price-protection/updates', validateTenant, async (req: any, res: any) => {
  try {
    const { productId, marketplaceId, reason } = req.query;

    const filters: any = {};
    if (productId) filters.productId = productId as string;
    if (marketplaceId) filters.marketplaceId = marketplaceId as string;
    if (reason) filters.reason = reason as string;

    const updates = await priceProtection.getPriceUpdateHistory(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: updates
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get price update history'
    });
  }
});

/**
 * GET /api/v1/price-protection/status
 * Get price protection system status
 */
router.get('/price-protection/status', validateTenant, async (req: any, res: any) => {
  try {
    // Get recent violations and updates
    const recentViolations = await priceProtection.getPriceViolations(req.tenantContext.tenantId, { status: 'active' });
    const recentUpdates = await priceProtection.getPriceUpdateHistory(req.tenantContext.tenantId);
    const rules = await priceProtection.getPriceProtectionRules(req.tenantContext.tenantId, { isActive: true });

    const status = {
      activeRules: rules.length,
      activeViolations: recentViolations.length,
      recentUpdates: recentUpdates.length,
      criticalViolations: recentViolations.filter(v => v.severity === 'critical').length,
      systemStatus: 'active'
    };

    res.json({
      success: true,
      data: status
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get price protection status'
    });
  }
});

export default router; 