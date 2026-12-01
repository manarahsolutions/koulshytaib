-- Offer schedule
ALTER TABLE "Offer" ADD COLUMN "startsAt" TIMESTAMP(3);
ALTER TABLE "Offer" ADD COLUMN "endsAt" TIMESTAMP(3);

-- Coupon rules
ALTER TABLE "Coupon" ADD COLUMN "minSubtotal" INTEGER;
ALTER TABLE "Coupon" ADD COLUMN "maxDiscount" INTEGER;
ALTER TABLE "Coupon" ADD COLUMN "perCustomerLimit" INTEGER;
ALTER TABLE "Coupon" ADD COLUMN "excludeOfferItems" BOOLEAN NOT NULL DEFAULT false;
