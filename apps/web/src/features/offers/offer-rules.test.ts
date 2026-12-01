import { describe, expect, it } from "vitest";
import { applyOffersToLines, isOfferLive } from "@/features/offers/apply-offers";
import { evaluateCoupon } from "@/features/checkout/coupon-math";
import type { Offer } from "@/features/offers/types";

const offer = (partial: Partial<Offer> & Pick<Offer, "id" | "type">): Offer => ({
  title: "عرض",
  productIds: ["dolma"],
  visible: true,
  active: true,
  featured: false,
  ctaLabel: "اطلب",
  sortOrder: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...partial,
});

describe("fixed-price offers on products with sizes", () => {
  const fixed = offer({ id: "f", type: "fixed_price", offerPrice: 10000 });

  it("charges the offer price for the base size", () => {
    const [line] = applyOffersToLines(
      [{ productId: "dolma", catalogUnitPrice: 12000, baseUnitPrice: 12000, quantity: 1 }],
      [fixed],
    );
    expect(line.unitPrice).toBe(10000);
  });

  it("gives the same IQD discount on a bigger size, not the base price", () => {
    const [line] = applyOffersToLines(
      [{ productId: "dolma", catalogUnitPrice: 37000, baseUnitPrice: 12000, quantity: 2 }],
      [fixed],
    );
    expect(line.unitPrice).toBe(35000);
    expect(line.lineTotal).toBe(70000);
    expect(line.savedPerUnit).toBe(2000);
  });
});

describe("offer schedule", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  it("is off before startsAt and from endsAt on", () => {
    expect(isOfferLive(offer({ id: "a", type: "percentage", startsAt: "2026-12-11T00:00:00Z" }), now)).toBe(false);
    expect(isOfferLive(offer({ id: "b", type: "percentage", endsAt: "2026-12-10T12:00:00Z" }), now)).toBe(false);
    expect(
      isOfferLive(
        offer({ id: "c", type: "percentage", startsAt: "2026-12-01T00:00:00Z", endsAt: "2026-12-31T00:00:00Z" }),
        now,
      ),
    ).toBe(true);
  });

  it("does not price lines with an expired offer", () => {
    const expired = offer({ id: "e", type: "percentage", discountPercent: 50, endsAt: "2026-12-01T00:00:00Z" });
    const [line] = applyOffersToLines(
      [{ productId: "dolma", catalogUnitPrice: 12000, quantity: 1 }],
      [expired],
      now,
    );
    expect(line.unitPrice).toBe(12000);
  });
});

describe("evaluateCoupon", () => {
  it("enforces the minimum order", () => {
    const r = evaluateCoupon({ type: "fixed_iqd", value: 5000, minSubtotal: 20000 }, { subtotal: 15000, eligibleSubtotal: 15000 });
    expect(r.ok).toBe(false);
  });

  it("caps a percent discount", () => {
    const r = evaluateCoupon({ type: "percent", value: 50, maxDiscount: 10000 }, { subtotal: 200000, eligibleSubtotal: 200000 });
    expect(r).toEqual({ ok: true, discount: 10000 });
  });

  it("without stacking, discounts only items with no offer", () => {
    const r = evaluateCoupon(
      { type: "percent", value: 10, excludeOfferItems: true },
      { subtotal: 30000, eligibleSubtotal: 10000 },
    );
    expect(r).toEqual({ ok: true, discount: 1000 });
  });

  it("without stacking, refuses a cart where everything is on offer", () => {
    const r = evaluateCoupon(
      { type: "percent", value: 10, excludeOfferItems: true },
      { subtotal: 30000, eligibleSubtotal: 0 },
    );
    expect(r.ok).toBe(false);
  });
});
