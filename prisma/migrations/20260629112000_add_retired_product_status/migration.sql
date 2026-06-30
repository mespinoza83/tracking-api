INSERT INTO "ProductStatus" ("name", "isActive", "createdAt", "updatedAt")
VALUES ('Retirado', true, NOW(), NOW())
ON CONFLICT ("name")
DO UPDATE SET
  "isActive" = true,
  "deletedAt" = NULL,
  "updatedAt" = NOW();
