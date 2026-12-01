"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  createCouponAction,
  setCouponActiveAction,
} from "@/app/actions/backend";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  formatIraqDateTime,
  iraqLocalInputToIso,
} from "@/lib/datetime/iraq-day";
import { formatPriceIQD } from "@/lib/format/price";
import type { CouponRecord } from "@/features/coupons/types";

export type AdminCouponsClientProps = {
  initialCoupons: CouponRecord[];
  loadError?: string | null;
};

export function AdminCouponsClient({
  initialCoupons,
  loadError = null,
}: AdminCouponsClientProps) {
  const router = useRouter();
  const formId = useId();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed_iqd">("percent");
  const [value, setValue] = useState("");
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [minSubtotal, setMinSubtotal] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  // Sensible defaults for new codes: once per customer, no stacking on offers
  const [perCustomerLimit, setPerCustomerLimit] = useState("1");
  const [excludeOfferItems, setExcludeOfferItems] = useState(true);
  const [expiresAt, setExpiresAt] = useState("");

  const onCreate = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const parsed = Number(value.trim());
      const optionalInt = (raw: string) => {
        const n = Number(raw.trim());
        return raw.trim() && Number.isFinite(n) && n > 0
          ? Math.trunc(n)
          : undefined;
      };
      const result = await createCouponAction({
        code,
        type,
        value: parsed,
        maxRedemptions: optionalInt(maxRedemptions),
        minSubtotal: optionalInt(minSubtotal),
        maxDiscount: optionalInt(maxDiscount),
        perCustomerLimit: optionalInt(perCustomerLimit),
        excludeOfferItems,
        expiresAt: iraqLocalInputToIso(expiresAt) ?? undefined,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setCode("");
      setValue("");
      setMaxRedemptions("");
      setMinSubtotal("");
      setMaxDiscount("");
      setPerCustomerLimit("1");
      setExcludeOfferItems(true);
      setExpiresAt("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (coupon: CouponRecord) => {
    setBusy(true);
    setError(null);
    try {
      const result = await setCouponActiveAction(coupon.id, !coupon.active);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-brand-navy">الكوبونات</h1>
        <p className="typo-caption mt-1 text-text-muted">
          أنشئ كود خصم يُطبَّق بعد عروض المنتجات وقبل رسوم التوصيل.
        </p>
      </header>

      <form
        onSubmit={(e) => void onCreate(e)}
        className="space-y-3 rounded-2xl border border-border-soft bg-surface-elevated p-4"
      >
        <h2 className="text-base font-semibold text-brand-navy">كوبون جديد</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id={`${formId}-code`}
            placeholder="الكود"
            dir="ltr"
            className="text-start"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
          />
          <Select
            id={`${formId}-type`}
            value={type}
            onChange={(e) =>
              setType(e.target.value as "percent" | "fixed_iqd")
            }
          >
            <option value="percent">نسبة مئوية</option>
            <option value="fixed_iqd">مبلغ ثابت (د.ع)</option>
          </Select>
          <Input
            id={`${formId}-value`}
            type="number"
            inputMode="numeric"
            placeholder={type === "percent" ? "مثلاً 10" : "مثلاً 2000"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
          <Input
            id={`${formId}-max`}
            type="number"
            inputMode="numeric"
            placeholder="عدد الاستخدامات الكلي (اختياري)"
            value={maxRedemptions}
            onChange={(e) => setMaxRedemptions(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs text-text-muted">
            أقل مبلغ للطلب (د.ع)
            <Input
              type="number"
              inputMode="numeric"
              placeholder="مثلاً 15000"
              value={minSubtotal}
              onChange={(e) => setMinSubtotal(e.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-xs text-text-muted">
            أقصى خصم (د.ع)
            <Input
              type="number"
              inputMode="numeric"
              placeholder="مثلاً 5000"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-xs text-text-muted">
            مرات لكل زبون (رقم هاتف)
            <Input
              type="number"
              inputMode="numeric"
              placeholder="فارغ = بلا حد"
              value={perCustomerLimit}
              onChange={(e) => setPerCustomerLimit(e.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-xs text-text-muted">
            ينتهي بـ (اختياري)
            <Input
              type="datetime-local"
              dir="ltr"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="mt-1 text-start"
            />
          </label>
        </div>
        <Checkbox
          id={`${formId}-no-stack`}
          checked={excludeOfferItems}
          onChange={(e) => setExcludeOfferItems(e.target.checked)}
          label="ما ينطبق على المنتجات اللي عليها عرض"
          description="الكود يخصم بس من الأكل اللي ما عليه عرض، حتى ما ينجمع خصمين على نفس الطبق"
        />
        <Button type="submit" loading={busy} size="sm">
          إنشاء
        </Button>
      </form>

      {error || loadError ? (
        <p className="text-sm text-danger" role="alert">
          {error ?? loadError}
        </p>
      ) : null}

      {initialCoupons.length === 0 ? (
        <p className="typo-caption text-text-muted">ماكو كوبونات بعد.</p>
      ) : (
        <ul className="divide-y divide-border-soft rounded-2xl border border-border-soft bg-surface-elevated">
          {initialCoupons.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p
                  className="font-semibold tabular-nums text-brand-navy"
                  dir="ltr"
                >
                  {c.code}
                </p>
                <p className="typo-caption text-text-muted">
                  {c.type === "percent"
                    ? `${c.value}%`
                    : formatPriceIQD(c.value)}
                  {" · "}
                  استخدامات: {c.redemptionCount}
                  {c.maxRedemptions != null ? ` / ${c.maxRedemptions}` : ""}
                  {" · "}
                  {c.active ? "فعّال" : "معطّل"}
                </p>
                <p className="typo-caption text-text-muted">
                  {[
                    c.minSubtotal != null
                      ? `من ${formatPriceIQD(c.minSubtotal)}`
                      : null,
                    c.maxDiscount != null
                      ? `أقصى خصم ${formatPriceIQD(c.maxDiscount)}`
                      : null,
                    c.perCustomerLimit != null
                      ? `${c.perCustomerLimit} لكل زبون`
                      : "بلا حد لكل زبون",
                    c.excludeOfferItems
                      ? "ما ينجمع ويا العروض"
                      : "ينجمع ويا العروض",
                    c.expiresAt
                      ? `ينتهي ${formatIraqDateTime(c.expiresAt)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void toggleActive(c)}
              >
                {c.active ? "تعطيل" : "تفعيل"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
