ALTER TABLE "Package" ADD COLUMN "barcode" TEXT;

CREATE UNIQUE INDEX "Package_barcode_key" ON "Package"("barcode");
