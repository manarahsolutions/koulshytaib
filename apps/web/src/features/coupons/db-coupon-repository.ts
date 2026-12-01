/**
 * Coupon persistence (server-only).
 */

import "server-only";
import type { Coupon as DbCoupon, CouponType as DbCouponType } from "@prisma/client";
import { BackendError } from "@/lib/db/errors";
import { prisma } from "@/lib/db/prisma";
import { createOpaqueId } from "@/lib/id";
import { evaluateCoupon } from "@/features/checkout/coupon-math";
import { normalizeIraqiPhone } from "@/lib/format/phone";
import type {
  CouponRecord,
  CouponTypeId,
  ValidateCouponResult,
} from "@/features/coupons/types";

export type { CouponRecord, ValidateCouponResult } from "@/features/coupons/types";

export function mapCoupon(row: DbCoupon): CouponRecord {
  return {
    id: row.id,
    code: row.code,
    type: row.type as CouponTypeId,
    value: row.value,
    active: row.active,
    expiresAt: row.expiresAt?.toISOString(),
    maxRedemptions: row.maxRedemptions ?? undefined,
    redemptionCount: row.redemptionCount,
    minSubtotal: row.minSubtotal ?? undefined,
    maxDiscount: row.maxDiscount ?? undefined,
    perCustomerLimit: row.perCustomerLimit ?? undefined,
    excludeOfferItems: row.excludeOfferItems,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function positiveIntOrNull(value: number | undefined): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  const n = Math.trunc(value);
  return n > 0 ? n : null;
}

/** Non-cancelled orders this customer already placed with the code. */
export async function countCustomerCouponUses(
  db: Pick<typeof prisma, "order">,
  code: string,
  customerId: string,
): Promise<number> {
  return db.order.count({
    where: { couponCode: code, customerId, status: { not: "cancelled" } },
  });
}

export async function dbListCoupons(): Promise<CouponRecord[]> {
  const rows = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map(mapCoupon);
}

export async function dbCreateCoupon(input: {
  code: string;
  type: "percent" | "fixed_iqd";
  value: number;
  maxRedemptions?: number;
  expiresAt?: string;
  minSubtotal?: number;
  maxDiscount?: number;
  perCustomerLimit?: number;
  excludeOfferItems?: boolean;
}): Promise<CouponRecord> {
  const code = input.code.trim().toUpperCase();
  if (!code || code.length < 3) {
    throw new BackendError("VALIDATION", "كود الكوبون قصير جداً");
  }
  if (input.type === "percent" && (input.value < 1 || input.value > 100)) {
    throw new BackendError("VALIDATION", "النسبة لازم بين 1 و 100");
  }
  if (input.type === "fixed_iqd" && input.value < 1) {
    throw new BackendError("VALIDATION", "مبلغ الخصم لازم يكون أكبر من صفر");
  }

  try {
    const row = await prisma.coupon.create({
      data: {
        id: createOpaqueId("cpn"),
        code,
        type: input.type as DbCouponType,
        value: Math.trunc(input.value),
        maxRedemptions: positiveIntOrNull(input.maxRedemptions),
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        minSubtotal: positiveIntOrNull(input.minSubtotal),
        maxDiscount: positiveIntOrNull(input.maxDiscount),
        perCustomerLimit: positiveIntOrNull(input.perCustomerLimit),
        excludeOfferItems: Boolean(input.excludeOfferItems),
      },
    });
    return mapCoupon(row);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      throw new BackendError("CONFLICT", "هذا الكود مستخدم مسبقاً");
    }
    throw error;
  }
}

export async function dbSetCouponActive(
  id: string,
  active: boolean,
): Promise<CouponRecord> {
  const row = await prisma.coupon.update({
    where: { id },
    data: { active },
  });
  return mapCoupon(row);
}

export async function dbValidateCouponForSubtotal(
  codeRaw: string,
  cart: { subtotal: number; eligibleSubtotal?: number; phone?: string },
): Promise<ValidateCouponResult> {
  const code = codeRaw.trim().toUpperCase();
  if (!code) throw new BackendError("VALIDATION", "اكتب كود الخصم");

  const row = await prisma.coupon.findUnique({ where: { code } });
  if (!row || !row.active) {
    throw new BackendError("VALIDATION", "كود الخصم غير صالح");
  }
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) {
    throw new BackendError("VALIDATION", "انتهت صلاحية هذا الكود");
  }
  if (
    row.maxRedemptions != null &&
    row.redemptionCount >= row.maxRedemptions
  ) {
    throw new BackendError("VALIDATION", "تم استهلاك هذا الكود بالكامل");
  }

  // Per-phone limit can only be checked once the phone is known; checkout
  // re-checks it inside the order transaction regardless.
  const phone = cart.phone ? normalizeIraqiPhone(cart.phone) : null;
  if (row.perCustomerLimit != null && phone) {
    const customer = await prisma.customer.findUnique({ where: { phone } });
    if (
      customer &&
      (await countCustomerCouponUses(prisma, row.code, customer.id)) >=
        row.perCustomerLimit
    ) {
      throw new BackendError("VALIDATION", "استخدمت هذا الكود قبل");
    }
  }

  const result = evaluateCoupon(row, {
    subtotal: cart.subtotal,
    eligibleSubtotal: cart.eligibleSubtotal ?? cart.subtotal,
  });
  if (!result.ok) throw new BackendError("VALIDATION", result.message);

  return {
    code: row.code,
    discount: result.discount,
    type: row.type as "percent" | "fixed_iqd",
    value: row.value,
  };
}
