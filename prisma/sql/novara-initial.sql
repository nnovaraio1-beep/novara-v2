CREATE EXTENSION IF NOT EXISTS pgcrypto;
BEGIN;

CREATE TYPE "AdminRole" AS ENUM ('super_admin', 'admin', 'content_manager', 'store_manager', 'support_agent', 'viewer');

CREATE TYPE "PublishStatus" AS ENUM ('draft', 'published', 'scheduled', 'archived');

CREATE TYPE "OrderStatus" AS ENUM ('draft', 'pending_payment', 'confirmed', 'in_review', 'in_progress', 'completed', 'cancelled');

CREATE TABLE "AdminUser" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" "AdminRole" NOT NULL DEFAULT 'viewer',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
  "twoFactorSecret" TEXT,
  "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
  "failedAttempts" INTEGER NOT NULL DEFAULT 0,
  "lockedUntil" TIMESTAMP(3),
  "lastLoginAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "PermissionGrant" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "permission" TEXT NOT NULL,
  "granted" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Session" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "csrfToken" TEXT NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Page" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "status" "PublishStatus" NOT NULL DEFAULT 'draft',
  "publishAt" TIMESTAMP(3),
  "seoId" TEXT,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "PageSection" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "pageId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "hidden" BOOLEAN NOT NULL DEFAULT false,
  "settings" JSONB NOT NULL
);

CREATE TABLE "Revision" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "snapshot" JSONB NOT NULL,
  "editedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ThemeSettings" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL DEFAULT 'NOVARA Default',
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "tokens" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "AnimationSettings" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "settings" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "ServiceImage" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "data" BYTEA NOT NULL,
  "mimeType" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "MediaAsset" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "filename" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "provider" TEXT NOT NULL DEFAULT 'local',
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "width" INTEGER,
  "height" INTEGER,
  "altEn" TEXT,
  "altAr" TEXT,
  "captionEn" TEXT,
  "captionAr" TEXT,
  "focalX" DOUBLE PRECISION,
  "focalY" DOUBLE PRECISION,
  "folder" TEXT,
  "checksum" TEXT,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Service" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "categoryKey" TEXT,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "descriptionEn" TEXT NOT NULL,
  "descriptionAr" TEXT NOT NULL,
  "valueEn" TEXT,
  "valueAr" TEXT,
  "priceFils" INTEGER,
  "billingType" TEXT NOT NULL DEFAULT 'once',
  "timelineEn" TEXT,
  "timelineAr" TEXT,
  "imageId" TEXT,
  "featuresEn" JSONB,
  "featuresAr" JSONB,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "purchasable" BOOLEAN NOT NULL DEFAULT true,
  "status" "PublishStatus" NOT NULL DEFAULT 'draft',
  "order" INTEGER NOT NULL DEFAULT 0,
  "seo" JSONB,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Package" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "categoryKey" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "descriptionEn" TEXT NOT NULL,
  "descriptionAr" TEXT NOT NULL,
  "priceFils" INTEGER,
  "salePriceFils" INTEGER,
  "currency" TEXT NOT NULL DEFAULT 'JOD',
  "billingType" TEXT NOT NULL DEFAULT 'once',
  "timelineEn" TEXT,
  "timelineAr" TEXT,
  "featuresEn" JSONB,
  "featuresAr" JSONB,
  "platforms" INTEGER,
  "posts" INTEGER,
  "stories" INTEGER,
  "reels" INTEGER,
  "aiVideos" INTEGER,
  "popular" BOOLEAN NOT NULL DEFAULT false,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "quoteOnly" BOOLEAN NOT NULL DEFAULT false,
  "addToCart" BOOLEAN NOT NULL DEFAULT true,
  "buyNow" BOOLEAN NOT NULL DEFAULT true,
  "status" "PublishStatus" NOT NULL DEFAULT 'draft',
  "order" INTEGER NOT NULL DEFAULT 0,
  "seo" JSONB,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Category" (
  "key" TEXT NOT NULL PRIMARY KEY,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "introEn" TEXT,
  "introAr" TEXT,
  "group" TEXT NOT NULL DEFAULT 'onetime',
  "imageId" TEXT,
  "order" INTEGER NOT NULL DEFAULT 0,
  "visible" BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE "AddOn" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "priceFils" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'JOD',
  "billingType" TEXT NOT NULL DEFAULT 'once',
  "maxQuantity" INTEGER NOT NULL DEFAULT 1,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE "PortfolioProject" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "clientName" TEXT,
  "isConcept" BOOLEAN NOT NULL DEFAULT true,
  "category" TEXT,
  "coverImageId" TEXT,
  "summaryEn" TEXT,
  "summaryAr" TEXT,
  "challengeEn" TEXT,
  "challengeAr" TEXT,
  "solutionEn" TEXT,
  "solutionAr" TEXT,
  "year" INTEGER,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "status" "PublishStatus" NOT NULL DEFAULT 'draft',
  "seo" JSONB,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "BlogPost" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "excerptEn" TEXT,
  "excerptAr" TEXT,
  "bodyEn" TEXT NOT NULL,
  "bodyAr" TEXT NOT NULL,
  "coverImageId" TEXT,
  "author" TEXT,
  "category" TEXT,
  "tags" JSONB,
  "publishAt" TIMESTAMP(3),
  "status" "PublishStatus" NOT NULL DEFAULT 'draft',
  "seo" JSONB,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "NavigationMenu" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "key" TEXT NOT NULL
);

CREATE TABLE "NavigationItem" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "menuId" TEXT NOT NULL,
  "labelEn" TEXT NOT NULL,
  "labelAr" TEXT NOT NULL,
  "href" TEXT NOT NULL,
  "external" BOOLEAN NOT NULL DEFAULT false,
  "newTab" BOOLEAN NOT NULL DEFAULT false,
  "order" INTEGER NOT NULL DEFAULT 0,
  "hideLocale" TEXT,
  "parentId" TEXT
);

CREATE TABLE "TranslationEntry" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "namespace" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "valueEn" TEXT NOT NULL,
  "valueAr" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "SiteSettings" (
  "id" TEXT NOT NULL DEFAULT 'singleton' PRIMARY KEY,
  "data" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "LegalDocument" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "key" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleAr" TEXT NOT NULL,
  "bodyEn" TEXT NOT NULL,
  "bodyAr" TEXT NOT NULL,
  "status" "PublishStatus" NOT NULL DEFAULT 'draft',
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "FormSubmission" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "type" TEXT NOT NULL,
  "data" JSONB NOT NULL,
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "isReplied" BOOLEAN NOT NULL DEFAULT false,
  "isSpam" BOOLEAN NOT NULL DEFAULT false,
  "assignedTo" TEXT,
  "notes" TEXT,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Customer" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT,
  "company" TEXT,
  "taxNumber" TEXT,
  "locale" TEXT NOT NULL DEFAULT 'en',
  "status" TEXT NOT NULL DEFAULT 'active',
  "tags" JSONB,
  "notes" TEXT,
  "passwordHash" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "CustomerSession" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "tokenHash" TEXT NOT NULL,
  "csrfToken" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revokedAt" TIMESTAMP(3),
  "ipAddress" TEXT,
  "userAgent" TEXT
);

CREATE TABLE "Order" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "orderNumber" TEXT NOT NULL,
  "customerId" TEXT,
  "email" TEXT NOT NULL,
  "status" "OrderStatus" NOT NULL DEFAULT 'draft',
  "subtotalFils" INTEGER NOT NULL,
  "discountFils" INTEGER NOT NULL DEFAULT 0,
  "taxFils" INTEGER NOT NULL DEFAULT 0,
  "totalFils" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'JOD',
  "couponCode" TEXT,
  "customerNote" TEXT,
  "internalNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "OrderItem" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "productSlug" TEXT NOT NULL,
  "productName" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "unitFils" INTEGER NOT NULL,
  "billingType" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "addons" JSONB NOT NULL
);

CREATE TABLE "Quotation" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "number" TEXT NOT NULL,
  "customerId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'open',
  "lineItems" JSONB NOT NULL,
  "discountFils" INTEGER NOT NULL DEFAULT 0,
  "taxFils" INTEGER NOT NULL DEFAULT 0,
  "totalFils" INTEGER NOT NULL DEFAULT 0,
  "currency" TEXT NOT NULL DEFAULT 'JOD',
  "notes" TEXT,
  "expiresAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Payment" (
  "checkoutIntegrity" TEXT,
  "providerReference" TEXT,
  "lastVerifiedAt" TIMESTAMP(3),
  "gatewayMode" TEXT,
  "id" TEXT NOT NULL PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "amountFils" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Invoice" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "invoiceNumber" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "totalFils" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'JOD',
  "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
  "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Coupon" (
  "code" TEXT NOT NULL PRIMARY KEY,
  "percentOff" INTEGER,
  "amountOffFils" INTEGER,
  "expiresAt" TIMESTAMP(3),
  "maxRedemptions" INTEGER,
  "timesRedeemed" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "PaymentProviderConfig" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "provider" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "mode" TEXT NOT NULL DEFAULT 'test',
  "currency" TEXT NOT NULL DEFAULT 'JOD',
  "publicId" TEXT,
  "instructions" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "actorId" TEXT,
  "actorEmail" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT,
  "entityId" TEXT,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "before" JSONB,
  "after" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "BackupRecord" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "createdById" TEXT,
  "storageKey" TEXT NOT NULL,
  "sizeBytes" INTEGER,
  "kind" TEXT NOT NULL DEFAULT 'full',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

CREATE INDEX "AdminUser_email_idx" ON "AdminUser"("email");

CREATE INDEX "AdminUser_role_idx" ON "AdminUser"("role");

CREATE UNIQUE INDEX "PermissionGrant_userId_permission_key" ON "PermissionGrant"("userId", "permission");

CREATE INDEX "PermissionGrant_userId_idx" ON "PermissionGrant"("userId");

CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

CREATE INDEX "Session_userId_idx" ON "Session"("userId");

CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

CREATE UNIQUE INDEX "Page_slug_key" ON "Page"("slug");

CREATE INDEX "Page_status_idx" ON "Page"("status");

CREATE INDEX "Page_slug_idx" ON "Page"("slug");

CREATE INDEX "PageSection_pageId_order_idx" ON "PageSection"("pageId", "order");

CREATE INDEX "Revision_entityType_entityId_idx" ON "Revision"("entityType", "entityId");

CREATE INDEX "MediaAsset_folder_idx" ON "MediaAsset"("folder");

CREATE INDEX "MediaAsset_checksum_idx" ON "MediaAsset"("checksum");

CREATE UNIQUE INDEX "Service_slug_key" ON "Service"("slug");

CREATE INDEX "Service_status_idx" ON "Service"("status");

CREATE INDEX "Service_categoryKey_idx" ON "Service"("categoryKey");

CREATE UNIQUE INDEX "Package_slug_key" ON "Package"("slug");

CREATE INDEX "Package_status_idx" ON "Package"("status");

CREATE INDEX "Package_categoryKey_idx" ON "Package"("categoryKey");

CREATE UNIQUE INDEX "AddOn_slug_key" ON "AddOn"("slug");

CREATE UNIQUE INDEX "PortfolioProject_slug_key" ON "PortfolioProject"("slug");

CREATE INDEX "PortfolioProject_status_idx" ON "PortfolioProject"("status");

CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

CREATE INDEX "BlogPost_status_idx" ON "BlogPost"("status");

CREATE UNIQUE INDEX "NavigationMenu_key_key" ON "NavigationMenu"("key");

CREATE INDEX "NavigationItem_menuId_order_idx" ON "NavigationItem"("menuId", "order");

CREATE UNIQUE INDEX "TranslationEntry_namespace_key_key" ON "TranslationEntry"("namespace", "key");

CREATE INDEX "TranslationEntry_namespace_idx" ON "TranslationEntry"("namespace");

CREATE UNIQUE INDEX "LegalDocument_key_key" ON "LegalDocument"("key");

CREATE INDEX "FormSubmission_type_idx" ON "FormSubmission"("type");

CREATE INDEX "FormSubmission_isRead_idx" ON "FormSubmission"("isRead");

CREATE UNIQUE INDEX "Customer_email_key" ON "Customer"("email");

CREATE INDEX "Customer_email_idx" ON "Customer"("email");

CREATE UNIQUE INDEX "CustomerSession_tokenHash_key" ON "CustomerSession"("tokenHash");

CREATE INDEX "CustomerSession_customerId_idx" ON "CustomerSession"("customerId");

CREATE INDEX "CustomerSession_expiresAt_idx" ON "CustomerSession"("expiresAt");

CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

CREATE INDEX "Order_status_idx" ON "Order"("status");

CREATE INDEX "Order_orderNumber_idx" ON "Order"("orderNumber");

CREATE UNIQUE INDEX "Quotation_number_key" ON "Quotation"("number");

CREATE INDEX "Quotation_status_idx" ON "Quotation"("status");

CREATE UNIQUE INDEX "Payment_providerReference_key" ON "Payment"("providerReference");

CREATE UNIQUE INDEX "Payment_provider_sessionId_key" ON "Payment"("provider", "sessionId");

CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");

CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");

CREATE UNIQUE INDEX "Invoice_orderId_key" ON "Invoice"("orderId");

CREATE UNIQUE INDEX "PaymentProviderConfig_provider_key" ON "PaymentProviderConfig"("provider");

CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");

CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");

CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PageSection" ADD CONSTRAINT "PageSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Revision" ADD CONSTRAINT "Revision_editedById_fkey" FOREIGN KEY ("editedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "NavigationItem" ADD CONSTRAINT "NavigationItem_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "NavigationMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CustomerSession" ADD CONSTRAINT "CustomerSession_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Order" ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
