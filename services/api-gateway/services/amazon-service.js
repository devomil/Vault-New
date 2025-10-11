// Amazon SP-API Service - Integrated from existing amazon-working-integration.js
const axios = require('axios');

class AmazonService {
  constructor() {
    this.config = {
      appId: process.env.AMAZON_SP_API_APP_ID,
      clientId: process.env.AMAZON_SP_API_CLIENT_ID,
      clientSecret: process.env.AMAZON_SP_API_CLIENT_SECRET,
      refreshToken: process.env.AMAZON_SP_API_REFRESH_TOKEN,
      region: process.env.AMAZON_SP_API_REGION || 'us-east-1',
      marketplaceId: process.env.AMAZON_SP_API_MARKETPLACE_ID || 'ATVPDKIKX0DER',
      sellerId: process.env.AMAZON_SP_API_SELLER_ID
    };
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async authenticate() {
    console.log('🔐 Authenticating with Amazon SP-API...');
    
    try {
      const formData = new URLSearchParams();
      formData.append('grant_type', 'refresh_token');
      formData.append('refresh_token', this.config.refreshToken);
      formData.append('client_id', this.config.clientId);
      formData.append('client_secret', this.config.clientSecret);
      
      const response = await axios.post('https://api.amazon.com/auth/o2/token', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      
      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
      
      console.log('✅ Amazon SP-API authentication successful');
      return true;
    } catch (error) {
      console.error('❌ Amazon SP-API authentication failed:', error.message);
      return false;
    }
  }

  async getOrders(startDate, endDate) {
    if (!this.accessToken || Date.now() >= this.tokenExpiry) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`https://sellingpartnerapi-na.amazon.com/orders/v0/orders`, {
        headers: {
          'x-amz-access-token': this.accessToken,
          'x-amz-date': new Date().toISOString()
        },
        params: {
          MarketplaceIds: this.config.marketplaceId,
          CreatedAfter: startDate,
          CreatedBefore: endDate,
          OrderStatuses: 'Unshipped,PartiallyShipped,Shipped'
        }
      });

      return response.data.payload.Orders || [];
    } catch (error) {
      console.error('❌ Error fetching Amazon orders:', error.message);
      return [];
    }
  }

  async getOrderItems(orderId) {
    if (!this.accessToken || Date.now() >= this.tokenExpiry) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`https://sellingpartnerapi-na.amazon.com/orders/v0/orders/${orderId}/orderItems`, {
        headers: {
          'x-amz-access-token': this.accessToken,
          'x-amz-date': new Date().toISOString()
        }
      });

      return response.data.payload.OrderItems || [];
    } catch (error) {
      console.error('❌ Error fetching Amazon order items:', error.message);
      return [];
    }
  }

  async searchCatalog(keywords, limit = 10) {
    if (!this.accessToken || Date.now() >= this.tokenExpiry) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`https://sellingpartnerapi-na.amazon.com/catalog/2022-04-01/items`, {
        headers: {
          'x-amz-access-token': this.accessToken,
          'x-amz-date': new Date().toISOString()
        },
        params: {
          keywords: keywords,
          marketplaceIds: this.config.marketplaceId,
          limit: limit
        }
      });

      return response.data.items || [];
    } catch (error) {
      console.error('❌ Error searching Amazon catalog:', error.message);
      return [];
    }
  }

  async getInventorySummary() {
    if (!this.accessToken || Date.now() >= this.tokenExpiry) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`https://sellingpartnerapi-na.amazon.com/fba/inventory/v1/summaries`, {
        headers: {
          'x-amz-access-token': this.accessToken,
          'x-amz-date': new Date().toISOString()
        },
        params: {
          marketplaceIds: this.config.marketplaceId,
          granularityType: 'Marketplace',
          granularityId: this.config.marketplaceId
        }
      });

      return response.data.payload.inventorySummaries || [];
    } catch (error) {
      console.error('❌ Error fetching Amazon inventory:', error.message);
      return [];
    }
  }

  async getMarketplaceParticipation() {
    if (!this.accessToken || Date.now() >= this.tokenExpiry) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`https://sellingpartnerapi-na.amazon.com/sellers/v1/marketplaceParticipations`, {
        headers: {
          'x-amz-access-token': this.accessToken,
          'x-amz-date': new Date().toISOString()
        }
      });

      return response.data.payload || [];
    } catch (error) {
      console.error('❌ Error fetching marketplace participation:', error.message);
      return [];
    }
  }

  // Get integration status
  async getIntegrationStatus() {
    try {
      const isAuthenticated = await this.authenticate();
      const marketplaceData = await this.getMarketplaceParticipation();
      
      return {
        status: isAuthenticated ? 'active' : 'inactive',
        authenticated: isAuthenticated,
        marketplaces: marketplaceData.length,
        lastSync: new Date().toISOString(),
        errors: 0
      };
    } catch (error) {
      return {
        status: 'error',
        authenticated: false,
        marketplaces: 0,
        lastSync: null,
        errors: 1,
        error: error.message
      };
    }
  }
}

module.exports = AmazonService;
