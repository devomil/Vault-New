import { Router } from 'express';
import { CWRVendorIntegration } from './cwr-vendor-integration';

const router = Router();
const cwrIntegration = new CWRVendorIntegration();

// Middleware to validate tenant context
const validateTenant = (req: any, res: any, next: any) => {
  if (!req.tenantContext) {
    return res.status(401).json({ error: 'Tenant context required' });
  }
  next();
};

/**
 * POST /api/v1/cwr/test-connection
 * Test SFTP connection to CWR
 */
router.post('/cwr/test-connection', validateTenant, async (req: any, res: any) => {
  try {
    const isConnected = await cwrIntegration.testConnection();

    res.json({
      success: isConnected,
      message: isConnected ? 'CWR SFTP connection successful' : 'CWR SFTP connection failed'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to test CWR connection'
    });
  }
});

/**
 * POST /api/v1/cwr/sync-catalog
 * Sync product catalog from CWR
 */
router.post('/cwr/sync-catalog', validateTenant, async (req: any, res: any) => {
  try {
    const result = await cwrIntegration.syncProductCatalog(req.tenantContext.tenantId);

    res.json({
      success: result.success,
      data: result,
      message: `Sync completed: ${result.productsProcessed} processed, ${result.productsCreated} created, ${result.productsUpdated} updated`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to sync CWR catalog'
    });
  }
});

/**
 * GET /api/v1/cwr/configuration
 * Get CWR configuration
 */
router.get('/cwr/configuration', validateTenant, async (req: any, res: any) => {
  try {
    const config = cwrIntegration.getConfiguration();

    res.json({
      success: true,
      data: config
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get CWR configuration'
    });
  }
});

/**
 * PUT /api/v1/cwr/configuration
 * Update CWR configuration
 */
router.put('/cwr/configuration', validateTenant, async (req: any, res: any) => {
  try {
    const { sftpHost, sftpPort, sftpUsername, sftpPassword, sftpPrivateKey, remoteDirectory, syncSchedule, syncTime } = req.body;

    const updates: any = {};
    if (sftpHost) updates.sftpHost = sftpHost;
    if (sftpPort) updates.sftpPort = sftpPort;
    if (sftpUsername) updates.sftpUsername = sftpUsername;
    if (sftpPassword) updates.sftpPassword = sftpPassword;
    if (sftpPrivateKey) updates.sftpPrivateKey = sftpPrivateKey;
    if (remoteDirectory) updates.remoteDirectory = remoteDirectory;
    if (syncSchedule) updates.syncSchedule = syncSchedule;
    if (syncTime) updates.syncTime = syncTime;

    const config = await cwrIntegration.updateConfiguration(updates);

    res.json({
      success: true,
      data: config,
      message: 'CWR configuration updated successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update CWR configuration'
    });
  }
});

/**
 * GET /api/v1/cwr/product-mappings
 * Get vendor product mappings for CWR
 */
router.get('/cwr/product-mappings', validateTenant, async (req: any, res: any) => {
  try {
    const mappings = await cwrIntegration.getVendorProductMappings(req.tenantContext.tenantId);

    res.json({
      success: true,
      data: mappings
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get CWR product mappings'
    });
  }
});

/**
 * GET /api/v1/cwr/sync-history
 * Get CWR sync history
 */
router.get('/cwr/sync-history', validateTenant, async (req: any, res: any) => {
  try {
    const { limit = 10 } = req.query;
    const history = await cwrIntegration.getSyncHistory(req.tenantContext.tenantId, parseInt(limit as string));

    res.json({
      success: true,
      data: history
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get CWR sync history'
    });
  }
});

/**
 * GET /api/v1/cwr/status
 * Get CWR integration status
 */
router.get('/cwr/status', validateTenant, async (req: any, res: any) => {
  try {
    const config = cwrIntegration.getConfiguration();
    const isConnected = await cwrIntegration.testConnection();

    const status = {
      isConnected,
      lastSync: config.lastSync,
      syncSchedule: config.syncSchedule,
      syncTime: config.syncTime,
      status: config.status
    };

    res.json({
      success: true,
      data: status
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get CWR status'
    });
  }
});

export default router; 