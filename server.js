const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Import mapping service
const MappingService = require('./services/api-gateway/services/mapping-service.js');
const mappingService = new MappingService();

// Mapping API routes
app.get('/api/mapping/vendors', async (req, res) => {
  try {
    const result = await mappingService.getAllVendorMappings();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/mapping/vendors/:vendorId', async (req, res) => {
  try {
    const result = await mappingService.getVendorMapping(req.params.vendorId);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/mapping/vendors/:vendorId/sample', async (req, res) => {
  try {
    const result = await mappingService.getSampleData(req.params.vendorId);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Serve mapping tool
app.get('/mapping', (req, res) => {
  res.sendFile(path.join(__dirname, 'mapping-tool.html'));
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});