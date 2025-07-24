import { Router } from 'express';
import { FulfillmentIntegrationService, FulfillmentRequest } from './fulfillment-integration-service';

const router = Router();
const fulfillmentService = new FulfillmentIntegrationService();

// Middleware to validate tenant context
const validateTenant = (req: any, res: any, next: any) => {
  if (!req.tenantContext) {
    return res.status(401).json({ error: 'Tenant context required' });
  }
  next();
};

/**
 * POST /api/v1/fulfillment/create-label
 * Create shipping label for an order
 */
router.post('/fulfillment/create-label', validateTenant, async (req: any, res: any) => {
  try {
    const { orderId, items, shippingAddress, serviceType, carrierPreference } = req.body;

    if (!orderId || !items || !shippingAddress || !serviceType) {
      return res.status(400).json({
        success: false,
        error: 'Order ID, items, shipping address, and service type are required'
      });
    }

    const request: FulfillmentRequest = {
      orderId,
      items,
      shippingAddress,
      serviceType,
      carrierPreference
    };

    const result = await fulfillmentService.createShippingLabel(request);

    if (result.success) {
      res.json({
        success: true,
        data: {
          trackingNumber: result.trackingNumber,
          labelUrl: result.labelUrl,
          cost: result.cost,
          estimatedDelivery: result.estimatedDelivery
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create shipping label'
    });
  }
});

/**
 * GET /api/v1/fulfillment/tracking/:trackingNumber
 * Get tracking information for a shipment
 */
router.get('/fulfillment/tracking/:trackingNumber', validateTenant, async (req: any, res: any) => {
  try {
    const { trackingNumber } = req.params;

    if (!trackingNumber) {
      return res.status(400).json({
        success: false,
        error: 'Tracking number is required'
      });
    }

    const trackingInfo = await fulfillmentService.updateTrackingInfo(trackingNumber);

    res.json({
      success: true,
      data: trackingInfo
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get tracking information'
    });
  }
});

/**
 * GET /api/v1/fulfillment/carriers
 * Get supported shipping carriers
 */
router.get('/fulfillment/carriers', validateTenant, async (req: any, res: any) => {
  try {
    const carriers = fulfillmentService.getSupportedCarriers();

    res.json({
      success: true,
      data: carriers
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get carriers'
    });
  }
});

/**
 * GET /api/v1/fulfillment/carriers/:carrierId
 * Get specific carrier information
 */
router.get('/fulfillment/carriers/:carrierId', validateTenant, async (req: any, res: any) => {
  try {
    const { carrierId } = req.params;

    const carrier = fulfillmentService.getCarrier(carrierId);

    if (!carrier) {
      return res.status(404).json({
        success: false,
        error: 'Carrier not found'
      });
    }

    res.json({
      success: true,
      data: carrier
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get carrier information'
    });
  }
});

/**
 * GET /api/v1/fulfillment/reports
 * Generate fulfillment report
 */
router.get('/fulfillment/reports', validateTenant, async (req: any, res: any) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'Start date and end date are required'
      });
    }

    const report = await fulfillmentService.generateFulfillmentReport(
      req.tenantContext.tenantId,
      new Date(startDate as string),
      new Date(endDate as string)
    );

    res.json({
      success: true,
      data: report
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate fulfillment report'
    });
  }
});

export default router; 