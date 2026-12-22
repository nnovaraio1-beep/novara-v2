-- Apply to a backed-up preview DB first.
CREATE TABLE IF NOT EXISTS "ServiceImage" ("id" TEXT PRIMARY KEY, "data" BYTEA NOT NULL, "mimeType" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "checkoutIntegrity" TEXT, ADD COLUMN IF NOT EXISTS "providerReference" TEXT, ADD COLUMN IF NOT EXISTS "lastVerifiedAt" TIMESTAMP(3), ADD COLUMN IF NOT EXISTS "gatewayMode" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Payment_providerReference_key" ON "Payment"("providerReference");
