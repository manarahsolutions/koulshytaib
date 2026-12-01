/**
 * Apply active offers to cart/checkout lines — pure helpers.
 * Best price for the customer wins when multiple offers overlap.
 */

import {
  calculatePercentageOfferPrice,
  resolveOfferPricing,
} from "@/features/offers/pricing";
import type { Offer } from "@/features/offers/types";

export type PricedLineInput = {
  productId: string;
  /** Unit price including chosen options */
  catalogUnitPrice: number;
  /**
   * Product base price without options. Fixed-price offers are defined on
   * this price, so they become a fixed IQD discount on larger options.
   */
  baseUnitPrice?: number;
  quantity: number;
  name?: string;
};

export type PricedLineResult = {
  productId: string;
  catalogUnitPrice: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  offerId?: string;
  offerTitle?: string;
  savedPerUnit: number;
};

function unitPriceForOffer(
  catalogUnitPrice: number,
  baseUnitPrice: number,
  offer: Offer,
): number | null {
  if (offer.type === "fixed_price") {
    const resolved = resolveOfferPricing(offer, baseUnitPrice);
    if (!resolved) return null;
    // "Dolma for 10,000" on a 12,000 base = 2,000 off whichever size is chosen.
    const discount = baseUnitPrice - resolved.offerPrice;
    if (discount <= 0) return null;
    return catalogUnitPrice - discount;
  }
  if (offer.type === "percentage" && offer.discountPercent != null) {
    try {
      return calculatePercentageOfferPrice(
        catalogUnitPrice,
        offer.discountPercent,
      );
    } catch {
      return null;
    }
  }
  return null;
}

/** Active, visible and inside its start/end window (if any). */
export function isOfferLive(offer: Offer, now: Date = new Date()): boolean {
  if (!offer.active || !offer.visible) return false;
  const t = now.getTime();
  if (offer.startsAt && new Date(offer.startsAt).getTime() > t) return false;
  if (offer.endsAt && new Date(offer.endsAt).getTime() <= t) return false;
  return true;
}

export function selectApplicableOffers(
  offers: Offer[],
  now: Date = new Date(),
): Offer[] {
  return offers.filter((o) => isOfferLive(o, now));
}

/**
 * For each line, pick the lowest unit price among applicable offers (or catalog).
 */
export function applyOffersToLines(
  lines: PricedLineInput[],
  offers: Offer[],
  now: Date = new Date(),
): PricedLineResult[] {
  const applicable = selectApplicableOffers(offers, now);

  return lines.map((line) => {
    const catalog = Math.max(0, Math.trunc(line.catalogUnitPrice));
    const base = Math.max(
      0,
      Math.trunc(line.baseUnitPrice ?? line.catalogUnitPrice),
    );
    const qty = Math.max(1, Math.trunc(line.quantity));
    let bestUnit = catalog;
    let bestOffer: Offer | undefined;

    for (const offer of applicable) {
      if (!offer.productIds.includes(line.productId)) continue;
      const offered = unitPriceForOffer(catalog, base, offer);
      if (offered == null || offered <= 0) continue;
      if (offered < bestUnit) {
        bestUnit = offered;
        bestOffer = offer;
      }
    }

    return {
      productId: line.productId,
      catalogUnitPrice: catalog,
      unitPrice: bestUnit,
      quantity: qty,
      lineTotal: bestUnit * qty,
      offerId: bestOffer?.id,
      offerTitle: bestOffer?.title,
      savedPerUnit: Math.max(0, catalog - bestUnit),
    };
  });
}

export function sumPricedLines(lines: PricedLineResult[]): number {
  return lines.reduce((sum, l) => sum + l.lineTotal, 0);
}
