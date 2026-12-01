"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getOffersSnapshot,
  subscribeOffers,
} from "@/features/offers/offer-repository";
import {
  filterAdminOffers,
  getCustomerOffers,
  getFeaturedOffer,
  getSecondaryOffers,
  type OfferListFilter,
} from "@/features/offers/selectors";
import { applyOffersToLines } from "@/features/offers/apply-offers";
import { listOffers } from "@/features/offers/offer-repository";
import type { Offer } from "@/features/offers/types";
import type { Product } from "@/types/catalog";
import {
  getProductsSnapshot,
  subscribeProducts,
} from "@/features/products/product-repository";

const EMPTY: Offer[] = [];

function subscribeOffersAndProducts(onChange: () => void): () => void {
  const a = subscribeOffers(onChange);
  const b = subscribeProducts(onChange);
  return () => {
    a();
    b();
  };
}

function getRevision(): string {
  const offers = getOffersSnapshot();
  const products = getProductsSnapshot();
  return [
    offers.map((o) => `${o.id}:${o.updatedAt}:${o.featured}`).join("|"),
    products.map((p) => `${p.id}:${p.updatedAt}:${p.available}:${p.visible}`).join("|"),
  ].join("::");
}

export function useOffersRevision(): string {
  return useSyncExternalStore(
    subscribeOffersAndProducts,
    getRevision,
    () => "0",
  );
}

export function useOffers(): Offer[] {
  return useSyncExternalStore(subscribeOffers, getOffersSnapshot, () => EMPTY);
}

export function useAdminOfferList(input: {
  query: string;
  status: OfferListFilter;
}): Offer[] {
  const revision = useOffersRevision();
  return useMemo(
    () => filterAdminOffers({ query: input.query, status: input.status }),

    [input.query, input.status, revision],
  );
}

export function useCustomerOfferViews() {
  const revision = useOffersRevision();
  return useMemo(
    () => ({
      featured: getFeaturedOffer(),
      secondary: getSecondaryOffers(),
      all: getCustomerOffers(),
    }),

    [revision],
  );
}

/**
 * Price a customer sees for one unit, with the best live offer applied —
 * same engine as the cart, so card, product page and cart always agree.
 */
export function useProductOfferPrice(
  product: Product | undefined,
  unitPrice: number = product?.price ?? 0,
): { price: number; compareAt?: number; offerTitle?: string } {
  const revision = useOffersRevision();
  return useMemo(() => {
    if (!product) return { price: unitPrice };
    const [line] = applyOffersToLines(
      [
        {
          productId: product.id,
          catalogUnitPrice: unitPrice,
          baseUnitPrice: product.price,
          quantity: 1,
        },
      ],
      listOffers(),
    );
    if (line?.offerId) {
      return {
        price: line.unitPrice,
        compareAt: unitPrice,
        offerTitle: line.offerTitle,
      };
    }
    return { price: unitPrice, compareAt: product.oldPrice };
    // `revision` re-runs this when offers or products change in the cache.
  }, [product, unitPrice, revision]);
}
