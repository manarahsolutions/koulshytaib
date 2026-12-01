/**
 * Pure coupon discount math — after offer-priced subtotal, before delivery fee.
 */

import { formatPriceIQD } from "@/lib/format/price";

export type CouponDiscountInput = {
  type: "percent" | "fixed_iqd";
  value: number;
  subtotal: number;
  /** Optional ceiling on the discount (IQD) */
  maxDiscount?: number | null;
};

export function calcCouponDiscount(input: CouponDiscountInput): number {
  const subtotal = Math.max(0, Math.trunc(input.subtotal));
  if (subtotal <= 0) return 0;
  const raw =
    input.type === "percent"
      ? Math.round(
          (subtotal * Math.min(100, Math.max(0, Math.trunc(input.value)))) /
            100,
        )
      : Math.max(0, Math.trunc(input.value));
  const cap =
    input.maxDiscount != null && input.maxDiscount > 0
      ? Math.trunc(input.maxDiscount)
      : Infinity;
  return Math.min(subtotal, raw, cap);
}

export type CouponRules = {
  type: "percent" | "fixed_iqd";
  value: number;
  minSubtotal?: number | null;
  maxDiscount?: number | null;
  /** true = only lines without a product offer count toward the discount */
  excludeOfferItems?: boolean;
};

export type CouponEvaluation =
  | { ok: true; discount: number }
  | { ok: false; message: string };

/**
 * Apply a coupon's rules to a cart. `subtotal` is after product offers;
 * `eligibleSubtotal` is the part of it with no offer applied.
 */
export function evaluateCoupon(
  rules: CouponRules,
  cart: { subtotal: number; eligibleSubtotal: number },
): CouponEvaluation {
  const subtotal = Math.max(0, Math.trunc(cart.subtotal));
  if (rules.minSubtotal != null && subtotal < rules.minSubtotal) {
    return {
      ok: false,
      message: `الكود يشتغل على الطلبات من ${formatPriceIQD(rules.minSubtotal)} وفوگ`,
    };
  }
  const base = rules.excludeOfferItems
    ? Math.max(0, Math.min(subtotal, Math.trunc(cart.eligibleSubtotal)))
    : subtotal;
  if (rules.excludeOfferItems && base <= 0) {
    return {
      ok: false,
      message: "الكود ما ينطبق على المنتجات اللي عليها عرض",
    };
  }
  const discount = calcCouponDiscount({
    type: rules.type,
    value: rules.value,
    subtotal: base,
    maxDiscount: rules.maxDiscount,
  });
  if (discount <= 0) {
    return { ok: false, message: "الكود ما يطبّق خصماً على هذا المجموع" };
  }
  return { ok: true, discount };
}

export function calcCheckoutTotalsWithCoupon(input: {
  subtotal: number;
  deliveryFee: number;
  couponDiscount?: number;
}): {
  subtotal: number;
  deliveryFee: number;
  couponDiscount: number;
  total: number;
} {
  const subtotal = Math.max(0, input.subtotal);
  const deliveryFee = Math.max(0, input.deliveryFee);
  const couponDiscount = Math.max(
    0,
    Math.min(subtotal, Math.floor(input.couponDiscount ?? 0)),
  );
  return {
    subtotal,
    deliveryFee,
    couponDiscount,
    total: subtotal - couponDiscount + deliveryFee,
  };
}
