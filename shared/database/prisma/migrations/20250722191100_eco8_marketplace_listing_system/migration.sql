-- AlterTable
ALTER TABLE "marketplace_listings" ADD COLUMN     "competitionLevel" TEXT,
ADD COLUMN     "confidenceScore" DECIMAL(65,30),
ADD COLUMN     "discoveryMethod" TEXT,
ADD COLUMN     "fulfillmentRequirements" JSONB,
ADD COLUMN     "listingRestrictions" JSONB,
ADD COLUMN     "opportunityScore" DECIMAL(65,30),
ADD COLUMN     "priceVolatility" DECIMAL(65,30),
ADD COLUMN     "salesVelocity" DECIMAL(65,30),
ADD COLUMN     "sellerRank" INTEGER;

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "dimensions" JSONB,
ADD COLUMN     "manufacturerPartNumber" TEXT,
ADD COLUMN     "mapPrice" DECIMAL(65,30),
ADD COLUMN     "msrp" DECIMAL(65,30),
ADD COLUMN     "upc" TEXT,
ADD COLUMN     "weight" DECIMAL(65,30);

-- CreateTable
CREATE TABLE "vendor_product_mappings" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "productId" TEXT,
    "vendorId" TEXT NOT NULL,
    "vendorSku" TEXT,
    "vendorCost" DECIMAL(65,30),
    "vendorPrice" DECIMAL(65,30),
    "vendorQuantity" INTEGER,
    "dropshipFee" DECIMAL(65,30),
    "shippingCost" DECIMAL(65,30),
    "markupPercentage" DECIMAL(65,30),
    "listingPercentage" DECIMAL(65,30) NOT NULL DEFAULT 100.0,
    "brandRules" JSONB,
    "categoryRules" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendor_product_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "automation_schedules" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "scheduleType" TEXT NOT NULL,
    "scheduleConfig" JSONB,
    "dependencies" JSONB,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "lastRun" TIMESTAMP(3),
    "nextRun" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "automation_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchasing_ai_decisions" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "masterProductId" TEXT,
    "decisionType" TEXT NOT NULL,
    "confidenceScore" DECIMAL(65,30),
    "reasoning" JSONB,
    "expectedProfitWarehouse" DECIMAL(65,30),
    "expectedProfitDropship" DECIMAL(65,30),
    "recommendedQuantity" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchasing_ai_decisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_product_analysis" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "masterProductId" TEXT,
    "marketplaceId" TEXT NOT NULL,
    "marketplaceListingId" TEXT,
    "sellerRank" INTEGER,
    "salesVelocity" DECIMAL(65,30),
    "competitionLevel" TEXT,
    "listingRestrictions" JSONB,
    "fulfillmentRequirements" JSONB,
    "priceVolatility" DECIMAL(65,30),
    "marketDemandScore" DECIMAL(65,30),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_product_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchasing_ai_feedback" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "decisionId" TEXT NOT NULL,
    "actualOutcome" TEXT,
    "actualProfit" DECIMAL(65,30),
    "actualQuantitySold" INTEGER,
    "feedbackRating" INTEGER,
    "feedbackNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "purchasing_ai_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchasing_ai_config" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "configType" TEXT NOT NULL,
    "configData" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchasing_ai_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendor_sync_sessions" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "sessionType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "recordsProcessed" INTEGER NOT NULL DEFAULT 0,
    "recordsUpdated" INTEGER NOT NULL DEFAULT 0,
    "recordsCreated" INTEGER NOT NULL DEFAULT 0,
    "errors" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendor_sync_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "automated_listing_jobs" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "jobType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "productsProcessed" INTEGER NOT NULL DEFAULT 0,
    "productsListed" INTEGER NOT NULL DEFAULT 0,
    "productsUpdated" INTEGER NOT NULL DEFAULT 0,
    "errors" JSONB,
    "results" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "automated_listing_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_alerts" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "productId" TEXT,
    "alertType" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "data" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "inventory_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "price_protection_rules" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ruleType" TEXT NOT NULL,
    "conditions" JSONB,
    "actions" JSONB,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "price_protection_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_monitoring" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "marketplaceId" TEXT NOT NULL,
    "monitoringType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "lastCheck" TIMESTAMP(3),
    "nextCheck" TIMESTAMP(3),
    "config" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_monitoring_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "new_product_discovery" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "vendorId" TEXT,
    "productSku" TEXT,
    "productName" TEXT,
    "discoveryMethod" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "opportunityScore" DECIMAL(65,30),
    "confidenceScore" DECIMAL(65,30),
    "marketplaceMatches" JSONB,
    "vendorData" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "new_product_discovery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "vendor_product_mappings_tenantId_vendorId_idx" ON "vendor_product_mappings"("tenantId", "vendorId");

-- CreateIndex
CREATE UNIQUE INDEX "vendor_product_mappings_tenantId_productId_vendorId_key" ON "vendor_product_mappings"("tenantId", "productId", "vendorId");

-- CreateIndex
CREATE INDEX "automation_schedules_tenantId_type_enabled_idx" ON "automation_schedules"("tenantId", "type", "enabled");

-- CreateIndex
CREATE INDEX "purchasing_ai_decisions_tenantId_decisionType_idx" ON "purchasing_ai_decisions"("tenantId", "decisionType");

-- CreateIndex
CREATE INDEX "purchasing_ai_decisions_tenantId_confidenceScore_idx" ON "purchasing_ai_decisions"("tenantId", "confidenceScore");

-- CreateIndex
CREATE INDEX "marketplace_product_analysis_tenantId_marketplaceId_idx" ON "marketplace_product_analysis"("tenantId", "marketplaceId");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_product_analysis_tenantId_masterProductId_marke_key" ON "marketplace_product_analysis"("tenantId", "masterProductId", "marketplaceId");

-- CreateIndex
CREATE INDEX "purchasing_ai_feedback_tenantId_decisionId_idx" ON "purchasing_ai_feedback"("tenantId", "decisionId");

-- CreateIndex
CREATE UNIQUE INDEX "purchasing_ai_config_tenantId_configType_key" ON "purchasing_ai_config"("tenantId", "configType");

-- CreateIndex
CREATE INDEX "vendor_sync_sessions_tenantId_vendorId_status_idx" ON "vendor_sync_sessions"("tenantId", "vendorId", "status");

-- CreateIndex
CREATE INDEX "vendor_sync_sessions_tenantId_startedAt_idx" ON "vendor_sync_sessions"("tenantId", "startedAt");

-- CreateIndex
CREATE INDEX "automated_listing_jobs_tenantId_jobType_status_idx" ON "automated_listing_jobs"("tenantId", "jobType", "status");

-- CreateIndex
CREATE INDEX "automated_listing_jobs_tenantId_startedAt_idx" ON "automated_listing_jobs"("tenantId", "startedAt");

-- CreateIndex
CREATE INDEX "inventory_alerts_tenantId_alertType_status_idx" ON "inventory_alerts"("tenantId", "alertType", "status");

-- CreateIndex
CREATE INDEX "inventory_alerts_tenantId_severity_idx" ON "inventory_alerts"("tenantId", "severity");

-- CreateIndex
CREATE INDEX "price_protection_rules_tenantId_ruleType_enabled_idx" ON "price_protection_rules"("tenantId", "ruleType", "enabled");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_monitoring_tenantId_marketplaceId_monitoringTyp_key" ON "marketplace_monitoring"("tenantId", "marketplaceId", "monitoringType");

-- CreateIndex
CREATE INDEX "new_product_discovery_tenantId_status_idx" ON "new_product_discovery"("tenantId", "status");

-- CreateIndex
CREATE INDEX "new_product_discovery_tenantId_opportunityScore_idx" ON "new_product_discovery"("tenantId", "opportunityScore");

-- CreateIndex
CREATE INDEX "marketplace_listings_tenantId_opportunityScore_idx" ON "marketplace_listings"("tenantId", "opportunityScore");

-- CreateIndex
CREATE INDEX "marketplace_listings_tenantId_discoveryMethod_idx" ON "marketplace_listings"("tenantId", "discoveryMethod");

-- CreateIndex
CREATE INDEX "products_tenantId_upc_idx" ON "products"("tenantId", "upc");

-- CreateIndex
CREATE INDEX "products_tenantId_manufacturerPartNumber_idx" ON "products"("tenantId", "manufacturerPartNumber");

-- AddForeignKey
ALTER TABLE "vendor_product_mappings" ADD CONSTRAINT "vendor_product_mappings_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_product_mappings" ADD CONSTRAINT "vendor_product_mappings_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_product_mappings" ADD CONSTRAINT "vendor_product_mappings_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "vendors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "automation_schedules" ADD CONSTRAINT "automation_schedules_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchasing_ai_decisions" ADD CONSTRAINT "purchasing_ai_decisions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchasing_ai_decisions" ADD CONSTRAINT "purchasing_ai_decisions_masterProductId_fkey" FOREIGN KEY ("masterProductId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_product_analysis" ADD CONSTRAINT "marketplace_product_analysis_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_product_analysis" ADD CONSTRAINT "marketplace_product_analysis_masterProductId_fkey" FOREIGN KEY ("masterProductId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_product_analysis" ADD CONSTRAINT "marketplace_product_analysis_marketplaceId_fkey" FOREIGN KEY ("marketplaceId") REFERENCES "marketplaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchasing_ai_feedback" ADD CONSTRAINT "purchasing_ai_feedback_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchasing_ai_feedback" ADD CONSTRAINT "purchasing_ai_feedback_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "purchasing_ai_decisions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchasing_ai_config" ADD CONSTRAINT "purchasing_ai_config_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_sync_sessions" ADD CONSTRAINT "vendor_sync_sessions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_sync_sessions" ADD CONSTRAINT "vendor_sync_sessions_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "vendors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "automated_listing_jobs" ADD CONSTRAINT "automated_listing_jobs_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_alerts" ADD CONSTRAINT "inventory_alerts_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_protection_rules" ADD CONSTRAINT "price_protection_rules_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_monitoring" ADD CONSTRAINT "marketplace_monitoring_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_monitoring" ADD CONSTRAINT "marketplace_monitoring_marketplaceId_fkey" FOREIGN KEY ("marketplaceId") REFERENCES "marketplaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "new_product_discovery" ADD CONSTRAINT "new_product_discovery_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
