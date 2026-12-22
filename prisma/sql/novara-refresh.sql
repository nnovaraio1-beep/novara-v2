-- Apply to a backed-up preview DB first.
CREATE TABLE IF NOT EXISTS "ServiceImage" ("id" TEXT PRIMARY KEY, "data" BYTEA NOT NULL, "mimeType" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
