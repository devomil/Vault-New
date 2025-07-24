import { Router } from 'express';
import { prisma } from '@vault/shared-database';
import { MarketplaceDiscoveryEngine } from './marketplace-discovery-engine';

const router = Router();
const discoveryEngine = new MarketplaceDiscoveryEngine();

// Middleware to validate tenant context
const validateTenant = (req: any, res: any, next: any) => {
  if (!req.tenantContext) {
    return res.status(401).json({ error: 'Tenant context required' });
  }
  next();
};

/**
 * POST /api/v1/discovery/upc
 * Discover products by UPC across all marketplaces
 */
router.post('/discovery/upc', validateTenant, async (req: any, res: any) => {
  try {
    const { upc } = req.body;

    if (!upc) {
      return res.status(400).json({
        success: false,
        error: 'UPC is required'
      });
    }

    const results = await discoveryEngine.discoverByUPC(req.tenantContext.tenantId, upc);

    res.json({
      success: true,
      data: results,
      message: `Found ${results.length} products for UPC ${upc}`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to discover by UPC'
    });
  }
});

/**
 * POST /api/v1/discovery/mpn
 * Discover products by MPN across all marketplaces
 */
router.post('/discovery/mpn', validateTenant, async (req: any, res: any) => {
  try {
    const { mpn } = req.body;

    if (!mpn) {
      return res.status(400).json({
        success: false,
        error: 'MPN is required'
      });
    }

    const results = await discoveryEngine.discoverByMPN(req.tenantContext.tenantId, mpn);

    res.json({
      success: true,
      data: results,
      message: `Found ${results.length} products for MPN ${mpn}`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to discover by MPN'
    });
  }
});

/**
 * POST /api/v1/discovery/title
 * Discover products by title similarity across all marketplaces
 */
router.post('/discovery/title', validateTenant, async (req: any, res: any) => {
  try {
    const { title, brand } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }

    const results = await discoveryEngine.discoverByTitle(req.tenantContext.tenantId, title, brand);

    res.json({
      success: true,
      data: results,
      message: `Found ${results.length} products for title "${title}"`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to discover by title'
    });
  }
});

/**
 * POST /api/v1/discovery/job
 * Create a discovery job
 */
router.post('/discovery/job', validateTenant, async (req: any, res: any) => {
  try {
    const { jobType, criteria } = req.body;

    if (!jobType || !criteria) {
      return res.status(400).json({
        success: false,
        error: 'Job type and criteria are required'
      });
    }

    const job = await discoveryEngine.createDiscoveryJob(req.tenantContext.tenantId, jobType, criteria);

    res.status(201).json({
      success: true,
      data: job,
      message: 'Discovery job created successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create discovery job'
    });
  }
});

/**
 * POST /api/v1/discovery/job/:jobId/execute
 * Execute a discovery job
 */
router.post('/discovery/job/:jobId/execute', validateTenant, async (req: any, res: any) => {
  try {
    const { jobId } = req.params;

    const job = await discoveryEngine.executeDiscoveryJob(jobId);

    res.json({
      success: true,
      data: job,
      message: `Discovery job executed: ${job.totalFound} products found`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to execute discovery job'
    });
  }
});

/**
 * GET /api/v1/discovery/job
 * Get discovery job history
 */
router.get('/discovery/job', validateTenant, async (req: any, res: any) => {
  try {
    const { limit = 20 } = req.query;

    const jobs = await discoveryEngine.getDiscoveryHistory(req.tenantContext.tenantId, parseInt(limit as string));

    res.json({
      success: true,
      data: jobs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get discovery history'
    });
  }
});

/**
 * GET /api/v1/discovery/job/:jobId
 * Get specific discovery job details
 */
router.get('/discovery/job/:jobId', validateTenant, async (req: any, res: any) => {
  try {
    const { jobId } = req.params;

    // Get job details from database
    const job = await prisma.automatedListingJob.findUnique({
      where: { id: jobId }
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Discovery job not found'
      });
    }

    res.json({
      success: true,
      data: job
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get discovery job'
    });
  }
});

/**
 * GET /api/v1/discovery/analysis
 * Get marketplace product analysis
 */
router.get('/discovery/analysis', validateTenant, async (req: any, res: any) => {
  try {
    const { sku, upc, mpn, minConfidence } = req.query;

    const filters: any = {};
    if (sku) filters.sku = sku as string;
    if (upc) filters.upc = upc as string;
    if (mpn) filters.mpn = mpn as string;
    if (minConfidence) filters.minConfidence = parseFloat(minConfidence as string);

    const analysis = await discoveryEngine.getMarketplaceAnalysis(req.tenantContext.tenantId, filters);

    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get marketplace analysis'
    });
  }
});

/**
 * POST /api/v1/discovery/weekly
 * Trigger weekly discovery for new products
 */
router.post('/discovery/weekly', validateTenant, async (req: any, res: any) => {
  try {
    // Create weekly discovery job
    const job = await discoveryEngine.createDiscoveryJob(req.tenantContext.tenantId, 'weekly_discovery', {});

    // Execute the job
    const result = await discoveryEngine.executeDiscoveryJob(job.id);

    res.json({
      success: true,
      data: result,
      message: `Weekly discovery completed: ${result.totalFound} new products discovered`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to execute weekly discovery'
    });
  }
});

/**
 * GET /api/v1/discovery/status
 * Get discovery system status
 */
router.get('/discovery/status', validateTenant, async (req: any, res: any) => {
  try {
    // Get recent discovery statistics
    const recentJobs = await discoveryEngine.getDiscoveryHistory(req.tenantContext.tenantId, 10);
    const recentAnalysis = await discoveryEngine.getMarketplaceAnalysis(req.tenantContext.tenantId, { minConfidence: 0.8 });

    const status = {
      lastDiscovery: recentJobs[0]?.startedAt || null,
      totalJobs: recentJobs.length,
      totalProductsDiscovered: recentJobs.reduce((sum, job) => sum + job.totalFound, 0),
      highConfidenceMatches: recentAnalysis.length,
      systemStatus: 'active'
    };

    res.json({
      success: true,
      data: status
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get discovery status'
    });
  }
});

export default router; 