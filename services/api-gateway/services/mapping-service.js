// Mapping Service - Vendor Field Mapping Tool
class MappingService {
  constructor() {
    // Define vendor configurations
    this.vendors = [
      {
        vendorId: 'cwr',
        vendorName: 'CWR Electronics',
        vendorType: 'electronics',
        fieldMappings: [
          {
            vendorField: 'ItemNumber',
            masterField: 'sku',
            status: 'mapped',
            description: 'Product SKU/Part Number'
          },
          {
            vendorField: 'Description',
            masterField: 'title',
            status: 'mapped',
            description: 'Product Title/Description'
          },
          {
            vendorField: 'UPC',
            masterField: 'upc',
            status: 'mapped',
            description: 'Universal Product Code'
          },
          {
            vendorField: 'Brand',
            masterField: 'brand',
            status: 'mapped',
            description: 'Product Brand/Manufacturer'
          },
          {
            vendorField: 'Cost',
            masterField: 'cost',
            status: 'mapped',
            description: 'Wholesale Cost'
          },
          {
            vendorField: 'MSRP',
            masterField: 'msrp',
            status: 'mapped',
            description: 'Manufacturer Suggested Retail Price'
          },
          {
            vendorField: 'Stock',
            masterField: 'quantity',
            status: 'mapped',
            description: 'Available Stock Quantity'
          },
          {
            vendorField: 'Category',
            masterField: 'category',
            status: 'mapped',
            description: 'Product Category'
          },
          {
            vendorField: 'Weight',
            masterField: 'weight',
            status: 'review',
            description: 'Product Weight (needs unit conversion)'
          },
          {
            vendorField: 'Dimensions',
            masterField: 'dimensions',
            status: 'review',
            description: 'Product Dimensions (needs parsing)'
          },
          {
            vendorField: 'ImageURL',
            masterField: 'imageUrl',
            status: 'mapped',
            description: 'Product Image URL'
          },
          {
            vendorField: 'Condition',
            masterField: 'condition',
            status: 'mapped',
            description: 'Product Condition (New/Refurb)'
          }
        ]
      },
      {
        vendorId: 'ingram',
        vendorName: 'Ingram Micro',
        vendorType: 'distributor',
        fieldMappings: [
          {
            vendorField: 'ingramPartNumber',
            masterField: 'sku',
            status: 'mapped',
            description: 'Ingram Part Number'
          },
          {
            vendorField: 'vendorPartNumber',
            masterField: 'manufacturerSku',
            status: 'mapped',
            description: 'Manufacturer Part Number'
          },
          {
            vendorField: 'description',
            masterField: 'title',
            status: 'mapped',
            description: 'Product Description'
          },
          {
            vendorField: 'upc',
            masterField: 'upc',
            status: 'mapped',
            description: 'UPC Code'
          },
          {
            vendorField: 'vendorName',
            masterField: 'brand',
            status: 'mapped',
            description: 'Vendor/Brand Name'
          },
          {
            vendorField: 'customerPrice',
            masterField: 'cost',
            status: 'mapped',
            description: 'Customer Price'
          },
          {
            vendorField: 'retailPrice',
            masterField: 'msrp',
            status: 'mapped',
            description: 'Retail Price'
          },
          {
            vendorField: 'totalAvailability',
            masterField: 'quantity',
            status: 'mapped',
            description: 'Total Available Quantity'
          },
          {
            vendorField: 'productClass',
            masterField: 'category',
            status: 'review',
            description: 'Product Class (needs category mapping)'
          },
          {
            vendorField: 'weight',
            masterField: 'weight',
            status: 'mapped',
            description: 'Product Weight'
          },
          {
            vendorField: 'imageUrl',
            masterField: 'imageUrl',
            status: 'mapped',
            description: 'Product Image'
          }
        ]
      },
      {
        vendorId: 'tech-data',
        vendorName: 'Tech Data',
        vendorType: 'distributor',
        fieldMappings: [
          {
            vendorField: 'TechDataSKU',
            masterField: 'sku',
            status: 'mapped',
            description: 'Tech Data SKU'
          },
          {
            vendorField: 'MfgPartNo',
            masterField: 'manufacturerSku',
            status: 'mapped',
            description: 'Manufacturer Part Number'
          },
          {
            vendorField: 'ProductDesc',
            masterField: 'title',
            status: 'mapped',
            description: 'Product Description'
          },
          {
            vendorField: 'UPCCode',
            masterField: 'upc',
            status: 'mapped',
            description: 'UPC Code'
          },
          {
            vendorField: 'Manufacturer',
            masterField: 'brand',
            status: 'mapped',
            description: 'Manufacturer Name'
          },
          {
            vendorField: 'CustomerPrice',
            masterField: 'cost',
            status: 'mapped',
            description: 'Customer Price'
          },
          {
            vendorField: 'MSRP',
            masterField: 'msrp',
            status: 'mapped',
            description: 'MSRP'
          },
          {
            vendorField: 'QtyAvailable',
            masterField: 'quantity',
            status: 'mapped',
            description: 'Quantity Available'
          },
          {
            vendorField: 'ProductCategory',
            masterField: 'category',
            status: 'review',
            description: 'Product Category (needs standardization)'
          },
          {
            vendorField: 'ShipWeight',
            masterField: 'weight',
            status: 'mapped',
            description: 'Shipping Weight'
          }
        ]
      }
    ];

    // Sample data for each vendor
    this.sampleData = {
      'cwr': {
        ItemNumber: 'CWR-12345',
        Description: 'Samsung 65" 4K Smart TV - UN65TU8000',
        UPC: '887276395234',
        Brand: 'Samsung',
        Cost: 549.99,
        MSRP: 799.99,
        Stock: 15,
        Category: 'Televisions',
        Weight: '52.3 lbs',
        Dimensions: '57.1 x 32.7 x 2.4 inches',
        ImageURL: 'https://example.com/images/samsung-tv.jpg',
        Condition: 'New'
      },
      'ingram': {
        ingramPartNumber: 'IM1234567',
        vendorPartNumber: 'MFG-ABC-123',
        description: 'HP LaserJet Pro M404dn Monochrome Printer',
        upc: '193808225321',
        vendorName: 'HP',
        customerPrice: 279.99,
        retailPrice: 379.99,
        totalAvailability: 42,
        productClass: 'PRINTERS',
        weight: 22.5,
        imageUrl: 'https://example.com/images/hp-printer.jpg'
      },
      'tech-data': {
        TechDataSKU: 'TD987654',
        MfgPartNo: 'DELL-XPS-13',
        ProductDesc: 'Dell XPS 13 9310 Laptop - Intel i7-1185G7',
        UPCCode: '884116353546',
        Manufacturer: 'Dell',
        CustomerPrice: 1199.99,
        MSRP: 1499.99,
        QtyAvailable: 8,
        ProductCategory: 'NOTEBOOKS',
        ShipWeight: 5.2
      }
    };
  }

  // Calculate accuracy score for a vendor
  calculateAccuracyScore(vendor) {
    const totalFields = vendor.fieldMappings.length;
    const mappedFields = vendor.fieldMappings.filter(m => m.status === 'mapped').length;
    const accuracyScore = Math.round((mappedFields / totalFields) * 100);

    return {
      accuracyScore,
      totalFields,
      mappedFields,
      reviewFields: vendor.fieldMappings.filter(m => m.status === 'review').length,
      missingFields: vendor.fieldMappings.filter(m => m.status === 'missing').length,
      errorFields: vendor.fieldMappings.filter(m => m.status === 'error').length
    };
  }

  // Get all vendor mappings
  async getAllVendorMappings() {
    try {
      const vendorsWithScores = this.vendors.map(vendor => ({
        ...vendor,
        accuracyScore: this.calculateAccuracyScore(vendor)
      }));

      return {
        success: true,
        data: vendorsWithScores
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get specific vendor mapping
  async getVendorMapping(vendorId) {
    try {
      const vendor = this.vendors.find(v => v.vendorId === vendorId);
      
      if (!vendor) {
        return {
          success: false,
          error: 'Vendor not found'
        };
      }

      return {
        success: true,
        data: {
          ...vendor,
          accuracyScore: this.calculateAccuracyScore(vendor)
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get sample data for a vendor
  async getSampleData(vendorId) {
    try {
      const sampleData = this.sampleData[vendorId];
      
      if (!sampleData) {
        return {
          success: false,
          error: 'Sample data not found for vendor'
        };
      }

      return {
        success: true,
        data: sampleData
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = MappingService;

