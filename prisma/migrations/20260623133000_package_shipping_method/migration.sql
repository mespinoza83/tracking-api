ALTER TABLE "Package" ADD COLUMN "shippingCost" DECIMAL(10,2);
ALTER TABLE "Package" ADD COLUMN "shippingMethodId" INTEGER;

CREATE INDEX "Package_shippingMethodId_idx" ON "Package"("shippingMethodId");

ALTER TABLE "Package" ADD CONSTRAINT "Package_shippingMethodId_fkey" FOREIGN KEY ("shippingMethodId") REFERENCES "ShippingMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
