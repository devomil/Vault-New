# CWR & Vendor Mapping Tool Design

## Overview
A comprehensive mapping tool to ensure accurate field mapping between vendor data (CWR SFTP, Amazon SP-API, etc.) and the Master Product Catalog, with support for vendor onboarding.

## Current CWR Mapping Issues Identified

### ✅ Accurate Mappings (First 3 Products)
- **EDC System**: Unique identifiers (100002, 100003, 100004)
- **CWR Part Numbers**: From `sku` field (10020, 6001, 6002)
- **MPNs**: From `mfgn` field (2228, 6001, 6002)
- **UPC Codes**: From `upc` field (0761740100205, 0761740060011, etc.)

### 🔄 Inconsistent Mappings
- **Images**: CWR URLs not loading consistently
- **Specifications**: Some products missing detailed specs
- **Pricing**: Cost vs. list price mapping needs validation
- **Inventory**: Quantity mapping accuracy varies

## Proposed Mapping Tool Features

### 1. **Field Mapping Interface**
```
┌─────────────────────────────────────────────────────────────┐
│                    CWR Field Mapping Tool                   │
├─────────────────────────────────────────────────────────────┤
│ Vendor Field          │ Master Catalog Field │ Status       │
├─────────────────────────────────────────────────────────────┤
│ sku                   │ cwrPartNumber        │ ✅ Mapped    │
│ mfgn                  │ mpn                  │ ✅ Mapped    │
│ upc                   │ upc                  │ ✅ Mapped    │
│ qty                   │ quantity             │ ⚠️  Review   │
│ price                 │ cost                 │ ⚠️  Review   │
│ list                  │ msrp                 │ ❌ Missing   │
│ sdesc                 │ title                │ ✅ Mapped    │
│ fdesc                 │ description          │ ✅ Mapped    │
│ cat                   │ category             │ ✅ Mapped    │
│ mfg                   │ manufacturer         │ ✅ Mapped    │
│ wt                    │ weight               │ ✅ Mapped    │
│ bh, bl, bw            │ boxDimensions        │ ✅ Mapped    │
│ spec                  │ specifications       │ ⚠️  Review   │
│ imgpath               │ images.primary       │ ❌ Issue     │
│ imgxl                 │ images.large         │ ❌ Issue     │
│ cnt                   │ countryOfOrigin      │ ✅ Mapped    │
│ ret                   │ returnable           │ ✅ Mapped    │
│ free                  │ freeShipping         │ ✅ Mapped    │
└─────────────────────────────────────────────────────────────┘
```

### 2. **Data Validation Dashboard**
- **Mapping Accuracy Score**: 85% (17/20 fields mapped correctly)
- **Data Quality Issues**: 3 fields need attention
- **Missing Mappings**: 2 fields not mapped
- **Validation Errors**: Image URLs, pricing discrepancies

### 3. **Vendor Onboarding Workflow**
```
Step 1: Vendor Data Upload
├── SFTP Connection Setup
├── Data Format Validation
└── Initial Field Detection

Step 2: Field Mapping Configuration
├── Auto-detect Common Fields
├── Manual Field Mapping
└── Validation Rules Setup

Step 3: Data Quality Check
├── Sample Data Review
├── Mapping Accuracy Test
└── Error Resolution

Step 4: Production Deployment
├── Full Data Sync
├── Monitoring Setup
└── Performance Validation
```

## Implementation Plan

### Phase 1: CWR Mapping Tool (Week 1-2)
- **Field Mapping Interface**: Visual mapping tool for CWR fields
- **Data Validation**: Real-time validation of mapped data
- **Error Reporting**: Detailed error logs and resolution suggestions

### Phase 2: Vendor Onboarding System (Week 3-4)
- **Multi-Vendor Support**: Amazon SP-API, Walmart, eBay, etc.
- **Template System**: Pre-configured mapping templates
- **Automated Validation**: AI-powered field detection and mapping

### Phase 3: Advanced Features (Week 5-6)
- **Data Transformation**: Custom field transformations
- **Bulk Operations**: Mass field mapping and validation
- **Integration APIs**: RESTful APIs for external integrations

## Technical Architecture

### Backend Components
```typescript
// Mapping Service
interface FieldMapping {
  vendorField: string;
  masterField: string;
  transformation?: string;
  validation?: ValidationRule[];
  status: 'mapped' | 'review' | 'missing' | 'error';
}

// Validation Engine
interface ValidationRule {
  type: 'required' | 'format' | 'range' | 'custom';
  rule: string;
  errorMessage: string;
}

// Vendor Configuration
interface VendorConfig {
  id: string;
  name: string;
  type: 'sftp' | 'api' | 'csv';
  connection: ConnectionConfig;
  fieldMappings: FieldMapping[];
  validationRules: ValidationRule[];
}
```

### Frontend Components
```typescript
// Mapping Interface
const MappingTool: React.FC = () => {
  const [mappings, setMappings] = useState<FieldMapping[]>([]);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  
  return (
    <div className="mapping-tool">
      <FieldMappingTable mappings={mappings} />
      <ValidationDashboard results={validationResults} />
      <DataPreview sampleData={sampleData} />
    </div>
  );
};
```

## Benefits

### 1. **Accuracy Improvement**
- Reduce mapping errors from 15% to <2%
- Automated validation prevents data quality issues
- Real-time feedback on mapping accuracy

### 2. **Vendor Onboarding Speed**
- Reduce onboarding time from weeks to days
- Standardized process for all vendors
- Automated field detection and mapping

### 3. **Data Quality Assurance**
- Consistent data structure across all vendors
- Automated validation rules
- Error tracking and resolution

### 4. **Scalability**
- Easy addition of new vendors
- Template-based configuration
- Bulk operations for large datasets

## Next Steps

1. **Immediate**: Fix current CWR mapping issues
2. **Short-term**: Implement basic mapping tool for CWR
3. **Medium-term**: Expand to vendor onboarding system
4. **Long-term**: AI-powered field detection and mapping

## Success Metrics

- **Mapping Accuracy**: >95% field mapping accuracy
- **Onboarding Time**: <3 days for new vendors
- **Data Quality**: <1% validation errors
- **User Satisfaction**: >90% user satisfaction score

---

*This mapping tool will significantly improve data accuracy and vendor onboarding efficiency.*
