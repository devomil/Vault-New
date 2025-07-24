import { Router } from 'express';
import { prisma } from '@vault/shared-database';
import { StockManagementService } from './stock-management-service';

const router = Router();
const stockService = new StockManagementService();

// Middleware to validate tenant context
const validateTenant = (req: any, res: any, next: any) => {
  if (!req.tenantContext) {
    return res.status(401).json({ error: 'Tenant context required' });
  }
  next();
};

/**
 * POST /api/v1/stock/monitor
 * Monitor stock levels and generate alerts
 */
router.post('/stock/monitor', validateTenant, async (req: any, res: any) => {
  try {
    const alerts = await stockService.monitorStockLevels(req.tenantContext.tenantId);

    res.json({
      success: true,
      data: alerts,
      message: `Generated ${alerts.length} stock alerts`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to monitor stock levels'
    });
  }
});

/**
 * GET /api/v1/stock/level/:productId
 * Get current stock level for a product
 */
router.get('/stock/level/:productId', validateTenant, async (req: any, res: any) => {
  try {
    const { productId } = req.params;

    const stockLevel = await stockService.getCurrentStockLevel(productId);

    res.json({
      success: true,
      data: stockLevel
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get stock level'
    });
  }
});

/**
 * GET /api/v1/stock/alerts
 * Get stock alerts
 */
router.get('/stock/alerts', validateTenant, async (req: any, res: any) => {
  try {
    const { status, severity, alertType } = req.query;

    const filters = {
      status: status as string,
      severity: severity as string,
      alertType: alertType as string
    };

    const alerts = await stockService.getStockAlerts(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: alerts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get stock alerts'
    });
  }
});

/**
 * PUT /api/v1/stock/alerts/:alertId/resolve
 * Resolve a stock alert
 */
router.put('/stock/alerts/:alertId/resolve', validateTenant, async (req: any, res: any) => {
  try {
    const { alertId } = req.params;

    // Update alert status to resolved
    const updatedAlert = await prisma.stockAlert.update({
      where: { id: alertId },
      data: {
        status: 'resolved',
        resolvedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: updatedAlert,
      message: 'Alert resolved successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to resolve alert'
    });
  }
});

/**
 * POST /api/v1/stock/reorder/generate
 * Generate automated reorder requests
 */
router.post('/stock/reorder/generate', validateTenant, async (req: any, res: any) => {
  try {
    const reorderRequests = await stockService.generateReorderRequests(req.tenantContext.tenantId);

    res.json({
      success: true,
      data: reorderRequests,
      message: `Generated ${reorderRequests.length} reorder requests`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate reorder requests'
    });
  }
});

/**
 * GET /api/v1/stock/reorder
 * Get reorder requests
 */
router.get('/stock/reorder', validateTenant, async (req: any, res: any) => {
  try {
    const { status, priority } = req.query;

    const filters = {
      status: status as string,
      priority: priority as string
    };

    const requests = await stockService.getReorderRequests(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: requests
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get reorder requests'
    });
  }
});

/**
 * PUT /api/v1/stock/reorder/:requestId/approve
 * Approve a reorder request
 */
router.put('/stock/reorder/:requestId/approve', validateTenant, async (req: any, res: any) => {
  try {
    const { requestId } = req.params;

    const updatedRequest = await prisma.reorderRequest.update({
      where: { id: requestId },
      data: {
        status: 'approved'
      }
    });

    res.json({
      success: true,
      data: updatedRequest,
      message: 'Reorder request approved'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to approve reorder request'
    });
  }
});

/**
 * PUT /api/v1/stock/reorder/:requestId/order
 * Mark reorder request as ordered
 */
router.put('/stock/reorder/:requestId/order', validateTenant, async (req: any, res: any) => {
  try {
    const { requestId } = req.params;

    const updatedRequest = await prisma.reorderRequest.update({
      where: { id: requestId },
      data: {
        status: 'ordered',
        orderedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: updatedRequest,
      message: 'Reorder request marked as ordered'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to mark reorder as ordered'
    });
  }
});

/**
 * PUT /api/v1/stock/reorder/:requestId/receive
 * Mark reorder request as received
 */
router.put('/stock/reorder/:requestId/receive', validateTenant, async (req: any, res: any) => {
  try {
    const { requestId } = req.params;

    const updatedRequest = await prisma.reorderRequest.update({
      where: { id: requestId },
      data: {
        status: 'received',
        receivedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: updatedRequest,
      message: 'Reorder request marked as received'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to mark reorder as received'
    });
  }
});

/**
 * POST /api/v1/stock/transfer
 * Create stock transfer between locations
 */
router.post('/stock/transfer', validateTenant, async (req: any, res: any) => {
  try {
    const { fromLocationId, toLocationId, items, priority } = req.body;

    if (!fromLocationId || !toLocationId || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'From location, to location, and items are required'
      });
    }

    const transfer = await stockService.createStockTransfer({
      fromLocationId,
      toLocationId,
      items,
      priority
    });

    res.status(201).json({
      success: true,
      data: transfer,
      message: 'Stock transfer created successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create stock transfer'
    });
  }
});

/**
 * GET /api/v1/stock/transfer
 * Get stock transfers
 */
router.get('/stock/transfer', validateTenant, async (req: any, res: any) => {
  try {
    const { status, priority } = req.query;

    const filters = {
      status: status as string,
      priority: priority as string
    };

    const transfers = await stockService.getStockTransfers(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: transfers
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get stock transfers'
    });
  }
});

/**
 * PUT /api/v1/stock/transfer/:transferId/progress
 * Update stock transfer progress
 */
router.put('/stock/transfer/:transferId/progress', validateTenant, async (req: any, res: any) => {
  try {
    const { transferId } = req.params;
    const { updates } = req.body;

    if (!updates || !Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        error: 'Updates array is required'
      });
    }

    const transfer = await stockService.updateTransferProgress(transferId, updates);

    res.json({
      success: true,
      data: transfer,
      message: 'Transfer progress updated successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update transfer progress'
    });
  }
});

/**
 * POST /api/v1/stock/forecast/:productId
 * Generate inventory forecast for a product
 */
router.post('/stock/forecast/:productId', validateTenant, async (req: any, res: any) => {
  try {
    const { productId } = req.params;
    const { period = 'weekly' } = req.body;

    const forecast = await stockService.generateInventoryForecast(productId, period);

    res.json({
      success: true,
      data: forecast,
      message: 'Inventory forecast generated successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate inventory forecast'
    });
  }
});

/**
 * GET /api/v1/stock/forecast/:productId
 * Get inventory forecast for a product
 */
router.get('/stock/forecast/:productId', validateTenant, async (req: any, res: any) => {
  try {
    const { productId } = req.params;
    const { period = 'weekly' } = req.query;

    const forecast = await prisma.inventoryForecast.findUnique({
      where: {
        productId_period: {
          productId,
          period: period as 'daily' | 'weekly' | 'monthly'
        }
      }
    });

    if (!forecast) {
      return res.status(404).json({
        success: false,
        error: 'Forecast not found'
      });
    }

    res.json({
      success: true,
      data: forecast
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get inventory forecast'
    });
  }
});

/**
 * GET /api/v1/stock/summary
 * Get stock management summary
 */
router.get('/stock/summary', validateTenant, async (req: any, res: any) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
    const end = endDate ? new Date(endDate as string) : new Date();

    // Get summary data
    const alerts = await stockService.getStockAlerts(req.tenantContext.tenantId);
    const reorderRequests = await stockService.getReorderRequests(req.tenantContext.tenantId);
    const transfers = await stockService.getStockTransfers(req.tenantContext.tenantId);

    const summary = {
      period: { startDate: start, endDate: end },
      alerts: {
        total: alerts.length,
        active: alerts.filter(a => a.status === 'active').length,
        critical: alerts.filter(a => a.severity === 'critical').length,
        high: alerts.filter(a => a.severity === 'high').length
      },
      reorderRequests: {
        total: reorderRequests.length,
        pending: reorderRequests.filter(r => r.status === 'pending').length,
        approved: reorderRequests.filter(r => r.status === 'approved').length,
        ordered: reorderRequests.filter(r => r.status === 'ordered').length,
        received: reorderRequests.filter(r => r.status === 'received').length
      },
      transfers: {
        total: transfers.length,
        pending: transfers.filter(t => t.status === 'pending').length,
        inProgress: transfers.filter(t => t.status === 'in_progress').length,
        completed: transfers.filter(t => t.status === 'completed').length
      }
    };

    res.json({
      success: true,
      data: summary
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get stock summary'
    });
  }
});

export default router; 