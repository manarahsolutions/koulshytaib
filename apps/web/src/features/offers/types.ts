/**
 * Offer domain — Admin + Customer shared promotions.
 * Active offers apply to matching cart/checkout lines.
 */

export type OfferType = "fixed_price" | "percentage";

export type OfferSurface = "cream" | "navy";

export type Offer = {
  id: string;
  title: string;
  description?: string;
  /** FK → Product.id — never store product names as the relationship */
  productIds: string[];
  type: OfferType;
  /**
   * Integer percent 1–100 when type === "percentage".
   * Authoritative discount for percentage offers.
   */
  discountPercent?: number;
  /**
   * Explicit IQD offer price when type === "fixed_price".
   * Authoritative for fixed offers (not rewritten when product price changes).
   */
  offerPrice?: number;
  /**
   * Optional baseline IQD for fixed-price display.
   * If omitted, Customer UI may fall back to the product’s current catalog price.
   */
  originalPrice?: number;
  /** Should customers see this offer? */
  visible: boolean;
  /** Is the promotion currently usable / eligible? */
  active: boolean;
  /** Homepage primary prominence (at most one) */
  featured: boolean;
  /** Short chip label, e.g. "خصم 20%" */
  badge?: string;
  imageSrc?: string;
  ctaLabel: string;
  surface?: OfferSurface;
  /**
   * Optional display copy; when empty and endsAt is set, the customer UI
   * shows the real end date instead.
   */
  expiresLabel?: string;
  /** ISO — offer applies from this moment (inclusive) */
  startsAt?: string;
  /** ISO — offer stops applying at this moment */
  endsAt?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateOfferInput = {
  title: string;
  description?: string;
  productIds: string[];
  type: OfferType;
  discountPercent?: number;
  offerPrice?: number;
  originalPrice?: number;
  visible?: boolean;
  active?: boolean;
  featured?: boolean;
  badge?: string;
  imageSrc?: string;
  ctaLabel?: string;
  surface?: OfferSurface;
  expiresLabel?: string;
  /** ISO string; null clears the bound */
  startsAt?: string | null;
  endsAt?: string | null;
  sortOrder?: number;
};

export type UpdateOfferInput = Partial<
  Omit<CreateOfferInput, "type"> & { type: OfferType }
>;

/** @deprecated Use OfferType — kept for old kind references during migration */
export type OfferKind = OfferType | "bundle" | "free_item" | "fixed" | "percentage";
