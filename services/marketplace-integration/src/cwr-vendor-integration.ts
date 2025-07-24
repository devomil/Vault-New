import { prisma } from '@vault/shared-database';
import * as fs from 'fs';
import * as path from 'path';

class Logger {
  constructor(private context: string) {}
  
  error(message: string, data?: any) {
    console.error(`[${this.context}] ${message}`, data);
  }
  
  info(message: string, data?: any) {
    console.log(`[${this.context}] ${message}`, data);
  }
}

export interface CWRProduct {
  sku: string;
  upc: string;
  mpn: string;
  title: string;
  description: string;
  brand: string;
  category: string;
  cost: number;
  msrp: number;
  map: number;
  weight: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  images: string[];
  specifications: { [key: string]: string };
  availability: 'in_stock' | 'out_of_stock' | 'discontinued';
  quantity: number;
  lastUpdated: Date;
}

export interface CWRConfiguration {
  sftpHost: string;
  sftpPort: number;
  sftpUsername: string;
  sftpPassword: string;
  sftpPrivateKey?: string;
  remoteDirectory: string;
  syncSchedule: 'daily' | 'weekly' | 'manual';
  syncTime: string; // HH:MM format
  lastSync: Date;
  status: 'active' | 'inactive' | 'error';
}

export interface VendorProductMapping {
  id: string;
  tenantId: string;
  vendorId: string;
  vendorSku: string;
  masterProductId: string;
  masterSku: string;
  cost: number;
  leadTime: number;
  minimumOrder: number;
  maximumOrder: number;
  isPreferred: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CWRVendorIntegration {
  private logger: Logger;
  private config: CWRConfiguration;

  constructor() {
    this.logger = new Logger('CWRVendorIntegration');
    this.config = this.loadConfiguration();
  }

  /**
   * Load CWR configuration from environment
   */
  private loadConfiguration(): CWRConfiguration {
    return {
      sftpHost: process.env.CWR_SFTP_HOST || 'sftp.cwr.com',
      sftpPort: parseInt(process.env.CWR_SFTP_PORT || '22'),
      sftpUsername: process.env.CWR_SFTP_USERNAME || '',
      sftpPassword: process.env.CWR_SFTP_PASSWORD || '',
      sftpPrivateKey: process.env.CWR_SFTP_PRIVATE_KEY,
      remoteDirectory: process.env.CWR_REMOTE_DIRECTORY || '/catalog',
      syncSchedule: (process.env.CWR_SYNC_SCHEDULE as 'daily' | 'weekly' | 'manual') || 'daily',
      syncTime: process.env.CWR_SYNC_TIME || '02:00',
      lastSync: new Date(),
      status: 'active'
    };
  }

  /**
   * Test SFTP connection to CWR
   */
  async testConnection(): Promise<boolean> {
    try {
      this.logger.info('Testing CWR SFTP connection', { host: this.config.sftpHost });

      // Mock SFTP connection test - in production, this would use an SFTP client
      const isConnected = await this.mockSFTPConnection();
      
      if (isConnected) {
        this.logger.info('CWR SFTP connection successful');
        return true;
      } else {
        throw new Error('Failed to connect to CWR SFTP server');
      }

    } catch (error) {
      this.logger.error('CWR SFTP connection failed', { error });
      return false;
    }
  }

  /**
   * Mock SFTP connection test
   */
  private async mockSFTPConnection(): Promise<boolean> {
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock connection success (90% success rate)
    return Math.random() > 0.1;
  }

  /**
   * Sync product catalog from CWR
   */
  async syncProductCatalog(tenantId: string): Promise<{
    success: boolean;
    productsProcessed: number;
    productsUpdated: number;
    productsCreated: number;
    errors: string[];
  }> {
    try {
      this.logger.info('Starting CWR product catalog sync', { tenantId });

      // Test connection first
      const isConnected = await this.testConnection();
      if (!isConnected) {
        throw new Error('Cannot connect to CWR SFTP server');
      }

      // Download catalog file from SFTP
      const catalogFile = await this.downloadCatalogFile();
      
      // Parse catalog file
      const cwrProducts = await this.parseCatalogFile(catalogFile);
      
      // Process products
      const result = await this.processProducts(tenantId, cwrProducts);
      
      // Update sync status
      await this.updateSyncStatus(tenantId, result);

      this.logger.info('CWR product catalog sync completed', result);
      return result;

    } catch (error) {
      this.logger.error('CWR product catalog sync failed', { tenantId, error });
      return {
        success: false,
        productsProcessed: 0,
        productsUpdated: 0,
        productsCreated: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  /**
   * Download catalog file from SFTP
   */
  private async downloadCatalogFile(): Promise<string> {
    try {
      this.logger.info('Downloading catalog file from CWR SFTP');

      // Mock SFTP download - in production, this would use an SFTP client
      const catalogData = await this.mockSFTPDownload();
      
      // Save to temporary file
      const tempFile = path.join(process.cwd(), 'temp', `cwr_catalog_${Date.now()}.csv`);
      fs.writeFileSync(tempFile, catalogData);

      this.logger.info('Catalog file downloaded', { file: tempFile });
      return tempFile;

    } catch (error) {
      this.logger.error('Failed to download catalog file', { error });
      throw error;
    }
  }

  /**
   * Mock SFTP download
   */
  private async mockSFTPDownload(): Promise<string> {
    // Simulate download delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate mock catalog data
    const headers = 'SKU,UPC,MPN,Title,Description,Brand,Category,Cost,MSRP,MAP,Weight,Length,Width,Height,Availability,Quantity,LastUpdated\n';
    
    const products = [];
    for (let i = 1; i <= 100; i++) {
      const product = [
        `CWR-${i.toString().padStart(6, '0')}`,
        `123456789${i.toString().padStart(3, '0')}`,
        `MPN-${i.toString().padStart(6, '0')}`,
        `CWR Product ${i}`,
        `Description for CWR Product ${i}`,
        'CWR Brand',
        'Electronics',
        (Math.random() * 100 + 10).toFixed(2),
        (Math.random() * 200 + 50).toFixed(2),
        (Math.random() * 150 + 30).toFixed(2),
        (Math.random() * 5 + 0.5).toFixed(2),
        (Math.random() * 20 + 5).toFixed(2),
        (Math.random() * 15 + 3).toFixed(2),
        (Math.random() * 10 + 2).toFixed(2),
        Math.random() > 0.2 ? 'in_stock' : 'out_of_stock',
        Math.floor(Math.random() * 1000),
        new Date().toISOString()
      ].join(',');
      
      products.push(product);
    }
    
    return headers + products.join('\n');
  }

  /**
   * Parse catalog file
   */
  private async parseCatalogFile(filePath: string): Promise<CWRProduct[]> {
    try {
      this.logger.info('Parsing catalog file', { file: filePath });

      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const lines = fileContent.split('\n');
      const headers = lines[0].split(',');
      
      const products: CWRProduct[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
          const values = lines[i].split(',');
          const product: CWRProduct = {
            sku: values[0] || '',
            upc: values[1] || '',
            mpn: values[2] || '',
            title: values[3] || '',
            description: values[4] || '',
            brand: values[5] || '',
            category: values[6] || '',
            cost: parseFloat(values[7]) || 0,
            msrp: parseFloat(values[8]) || 0,
            map: parseFloat(values[9]) || 0,
            weight: parseFloat(values[10]) || 0,
            dimensions: {
              length: parseFloat(values[11]) || 0,
              width: parseFloat(values[12]) || 0,
              height: parseFloat(values[13]) || 0
            },
            images: [],
            specifications: {},
            availability: values[14] as 'in_stock' | 'out_of_stock' | 'discontinued' || 'out_of_stock',
            quantity: parseInt(values[15]) || 0,
            lastUpdated: new Date(values[16]) || new Date()
          };
          
          products.push(product);
        }
      }

      this.logger.info('Catalog file parsed', { productCount: products.length });
      return products;

    } catch (error) {
      this.logger.error('Failed to parse catalog file', { file: filePath, error });
      throw error;
    }
  }

  /**
   * Process CWR products
   */
  private async processProducts(tenantId: string, cwrProducts: CWRProduct[]): Promise<{
    success: boolean;
    productsProcessed: number;
    productsUpdated: number;
    productsCreated: number;
    errors: string[];
  }> {
    let productsProcessed = 0;
    let productsUpdated = 0;
    let productsCreated = 0;
    const errors: string[] = [];

    for (const cwrProduct of cwrProducts) {
      try {
        productsProcessed++;
        
        // Check if product exists in master catalog
        let masterProduct = await this.findMasterProduct(tenantId, cwrProduct);
        
        if (masterProduct) {
          // Update existing product
          await this.updateMasterProduct(masterProduct.id, cwrProduct);
          productsUpdated++;
        } else {
          // Create new product
          masterProduct = await this.createMasterProduct(tenantId, cwrProduct);
          productsCreated++;
        }

        // Create or update vendor product mapping
        await this.createVendorProductMapping(tenantId, masterProduct.id, cwrProduct);

      } catch (error) {
        const errorMsg = `Failed to process product ${cwrProduct.sku}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(errorMsg);
        this.logger.error(errorMsg, { cwrProduct });
      }
    }

    return {
      success: errors.length === 0,
      productsProcessed,
      productsUpdated,
      productsCreated,
      errors
    };
  }

  /**
   * Find master product by UPC, MPN, or SKU
   */
  private async findMasterProduct(tenantId: string, cwrProduct: CWRProduct): Promise<any> {
    // Try to find by UPC first
    if (cwrProduct.upc) {
      const product = await prisma.product.findFirst({
        where: {
          tenantId,
          upc: cwrProduct.upc
        }
      });
      if (product) return product;
    }

    // Try to find by MPN
    if (cwrProduct.mpn) {
      const product = await prisma.product.findFirst({
        where: {
          tenantId,
          mpn: cwrProduct.mpn
        }
      });
      if (product) return product;
    }

    // Try to find by SKU (exact match)
    const product = await prisma.product.findFirst({
      where: {
        tenantId,
        sku: cwrProduct.sku
      }
    });

    return product;
  }

  /**
   * Create master product
   */
  private async createMasterProduct(tenantId: string, cwrProduct: CWRProduct): Promise<any> {
    const product = await prisma.product.create({
      data: {
        tenantId,
        sku: cwrProduct.sku,
        upc: cwrProduct.upc,
        mpn: cwrProduct.mpn,
        title: cwrProduct.title,
        description: cwrProduct.description,
        brand: cwrProduct.brand,
        category: cwrProduct.category,
        weight: cwrProduct.weight,
        dimensions: cwrProduct.dimensions,
        images: cwrProduct.images,
        specifications: cwrProduct.specifications,
        status: 'active'
      }
    });

    this.logger.info('Master product created', { productId: product.id, sku: cwrProduct.sku });
    return product;
  }

  /**
   * Update master product
   */
  private async updateMasterProduct(productId: string, cwrProduct: CWRProduct): Promise<void> {
    await prisma.product.update({
      where: { id: productId },
      data: {
        title: cwrProduct.title,
        description: cwrProduct.description,
        brand: cwrProduct.brand,
        category: cwrProduct.category,
        weight: cwrProduct.weight,
        dimensions: cwrProduct.dimensions,
        images: cwrProduct.images,
        specifications: cwrProduct.specifications,
        updatedAt: new Date()
      }
    });

    this.logger.info('Master product updated', { productId, sku: cwrProduct.sku });
  }

  /**
   * Create vendor product mapping
   */
  private async createVendorProductMapping(tenantId: string, masterProductId: string, cwrProduct: CWRProduct): Promise<void> {
    // Get CWR vendor ID
    const cwrVendor = await this.getCWRVendor(tenantId);
    
    // Check if mapping already exists
    const existingMapping = await prisma.vendorProductMapping.findFirst({
      where: {
        tenantId,
        vendorId: cwrVendor.id,
        masterProductId
      }
    });

    if (existingMapping) {
      // Update existing mapping
      await prisma.vendorProductMapping.update({
        where: { id: existingMapping.id },
        data: {
          vendorSku: cwrProduct.sku,
          cost: cwrProduct.cost,
          leadTime: 7, // Default CWR lead time
          minimumOrder: 1,
          maximumOrder: cwrProduct.quantity,
          isActive: cwrProduct.availability === 'in_stock',
          updatedAt: new Date()
        }
      });
    } else {
      // Create new mapping
      await prisma.vendorProductMapping.create({
        data: {
          tenantId,
          vendorId: cwrVendor.id,
          vendorSku: cwrProduct.sku,
          masterProductId,
          masterSku: cwrProduct.sku,
          cost: cwrProduct.cost,
          leadTime: 7, // Default CWR lead time
          minimumOrder: 1,
          maximumOrder: cwrProduct.quantity,
          isPreferred: true, // CWR is primary vendor
          isActive: cwrProduct.availability === 'in_stock'
        }
      });
    }

    this.logger.info('Vendor product mapping created/updated', { 
      masterProductId, 
      vendorSku: cwrProduct.sku 
    });
  }

  /**
   * Get CWR vendor
   */
  private async getCWRVendor(tenantId: string): Promise<any> {
    let vendor = await prisma.vendor.findFirst({
      where: {
        tenantId,
        name: 'CWR'
      }
    });

    if (!vendor) {
      // Create CWR vendor if it doesn't exist
      vendor = await prisma.vendor.create({
        data: {
          tenantId,
          name: 'CWR',
          code: 'CWR',
          type: 'distributor',
          contactInfo: {
            email: 'orders@cwr.com',
            phone: '1-800-CWR-ORDERS'
          },
          status: 'active'
        }
      });
    }

    return vendor;
  }

  /**
   * Update sync status
   */
  private async updateSyncStatus(tenantId: string, result: any): Promise<void> {
    // Update configuration with last sync time
    this.config.lastSync = new Date();
    this.config.status = result.success ? 'active' : 'error';

    // Store sync status in database
    await prisma.vendorSyncSession.create({
      data: {
        tenantId,
        vendorId: (await this.getCWRVendor(tenantId)).id,
        syncType: 'product_catalog',
        status: result.success ? 'completed' : 'failed',
        productsProcessed: result.productsProcessed,
        productsUpdated: result.productsUpdated,
        productsCreated: result.productsCreated,
        errorCount: result.errors.length,
        startedAt: new Date(Date.now() - 300000), // 5 minutes ago
        completedAt: new Date()
      }
    });
  }

  /**
   * Get CWR configuration
   */
  getConfiguration(): CWRConfiguration {
    return { ...this.config };
  }

  /**
   * Update CWR configuration
   */
  async updateConfiguration(updates: Partial<CWRConfiguration>): Promise<CWRConfiguration> {
    this.config = { ...this.config, ...updates };
    
    // Test connection with new configuration
    const isConnected = await this.testConnection();
    this.config.status = isConnected ? 'active' : 'error';
    
    return this.config;
  }

  /**
   * Get vendor product mappings for CWR
   */
  async getVendorProductMappings(tenantId: string): Promise<VendorProductMapping[]> {
    const cwrVendor = await this.getCWRVendor(tenantId);
    
    const mappings = await prisma.vendorProductMapping.findMany({
      where: {
        tenantId,
        vendorId: cwrVendor.id
      },
      include: {
        masterProduct: true
      }
    });

    return mappings as VendorProductMapping[];
  }

  /**
   * Get sync history
   */
  async getSyncHistory(tenantId: string, limit: number = 10): Promise<any[]> {
    const cwrVendor = await this.getCWRVendor(tenantId);
    
    const history = await prisma.vendorSyncSession.findMany({
      where: {
        tenantId,
        vendorId: cwrVendor.id
      },
      orderBy: {
        startedAt: 'desc'
      },
      take: limit
    });

    return history;
  }
} 