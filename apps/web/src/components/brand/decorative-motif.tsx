import type { HTMLAttributes } from "react";
import {
  OrnamentBorderSvg,
  OrnamentCardSvg,
  OrnamentCornerSvg,
  OrnamentDividerSvg,
  OrnamentFieldSvg,
  OrnamentSideSvg,
} from "@/components/brand/brand-ornaments";
import { cn } from "@/lib/utils/cn";

/**
 * Decorative language for كلشي طيب — drawn only from the brand guideline
 * icons (rounded star, sparkle, ornamental tile, smile flower) in the
 * guideline colours. Variant names are kept from the earlier textile/floral
 * set so existing call sites keep working.
 */

export type DecorativeMotifVariant =
  | "divider"
  | "border"
  | "corner"
  | "hero"
  | "card"
  | "strip"
  | "floral-divider"
  | "floral-border"
  | "floral-corner"
  | "floral-side"
  | "floral-field"
  | "floral-card";

export type DecorativeMotifDensity = "subtle" | "medium";
export type DecorativeMotifTone =
  | "navy"
  | "raspberry"
  | "yellow"
  | "green"
  | "muted";

export type DecorativeMotifProps = HTMLAttributes<HTMLDivElement> & {
  variant: DecorativeMotifVariant;
  density?: DecorativeMotifDensity;
  tone?: DecorativeMotifTone;
};

const toneClass: Record<DecorativeMotifTone, string> = {
  navy: "text-brand-navy",
  raspberry: "text-brand-primary",
  yellow: "text-brand-secondary",
  green: "text-brand-green",
  muted: "text-text-muted",
};

const densityOpacity: Record<DecorativeMotifDensity, string> = {
  subtle: "opacity-[var(--pattern-opacity-subtle)]",
  medium: "opacity-[var(--pattern-opacity-medium)]",
};

/**
 * Reusable brand ornament.
 * Always decorative — not focusable, not content.
 */
export function DecorativeMotif({
  variant,
  density = "subtle",
  tone = "navy",
  className,
  ...props
}: DecorativeMotifProps) {
  const common = cn(
    "pointer-events-none select-none",
    toneClass[tone],
    className,
  );

  if (variant === "divider") {
    return (
      <div
        className={cn(
          common,
          "flex items-center justify-center opacity-[var(--pattern-opacity-strong)]",
        )}
        role="presentation"
        data-motif="divider"
        aria-hidden
        {...props}
      >
        <OrnamentDividerSvg />
      </div>
    );
  }

  if (variant === "border") {
    return (
      <div
        className={cn(
          common,
          "w-full opacity-[var(--pattern-opacity-strong)]",
        )}
        role="presentation"
        data-motif="border"
        aria-hidden
        {...props}
      >
        <OrnamentBorderSvg height={12} />
      </div>
    );
  }

  if (variant === "corner" || variant === "card") {
    return (
      <div
        className={cn(
          common,
          densityOpacity[density],
          variant === "card"
            ? "size-[var(--pattern-size-sm)]"
            : "size-[var(--pattern-size-md)]",
        )}
        role="presentation"
        data-motif={variant}
        aria-hidden
        {...props}
      >
        {variant === "card" ? <OrnamentCardSvg /> : <OrnamentCornerSvg />}
      </div>
    );
  }

  if (variant === "strip") {
    return (
      <div
        className={cn(common, densityOpacity[density], "w-full")}
        role="presentation"
        data-motif="strip"
        aria-hidden
        {...props}
      >
        <OrnamentBorderSvg height={8} />
      </div>
    );
  }

  if (variant === "floral-divider") {
    return (
      <div
        className={cn(
          common,
          "flex items-center justify-center opacity-[var(--pattern-opacity-strong)]",
        )}
        role="presentation"
        data-motif="floral-divider"
        aria-hidden
        {...props}
      >
        <OrnamentDividerSvg />
      </div>
    );
  }

  if (variant === "floral-border") {
    return (
      <div
        className={cn(
          common,
          "w-full opacity-[var(--pattern-opacity-strong)]",
        )}
        role="presentation"
        data-motif="floral-border"
        aria-hidden
        {...props}
      >
        <OrnamentBorderSvg height={14} />
      </div>
    );
  }

  if (variant === "floral-corner") {
    return (
      <div
        className={cn(
          common,
          densityOpacity[density],
          "size-[var(--pattern-size-md)]",
        )}
        role="presentation"
        data-motif="floral-corner"
        aria-hidden
        {...props}
      >
        <OrnamentCornerSvg />
      </div>
    );
  }

  if (variant === "floral-card") {
    return (
      <div
        className={cn(
          common,
          densityOpacity[density],
          "size-[var(--pattern-size-sm)]",
        )}
        role="presentation"
        data-motif="floral-card"
        aria-hidden
        {...props}
      >
        <OrnamentCardSvg />
      </div>
    );
  }

  if (variant === "floral-side") {
    return (
      <div
        className={cn(
          common,
          densityOpacity[density],
          "absolute inset-y-0 w-[min(28%,7.5rem)] max-sm:w-[22%]",
        )}
        role="presentation"
        data-motif="floral-side"
        aria-hidden
        {...props}
      >
        <OrnamentSideSvg />
      </div>
    );
  }

  if (variant === "floral-field") {
    return (
      <div
        className={cn(
          common,
          densityOpacity[density],
          "absolute inset-0 overflow-hidden",
        )}
        role="presentation"
        data-motif="floral-field"
        aria-hidden
        {...props}
      >
        <OrnamentFieldSvg />
      </div>
    );
  }

  // hero — field motif, typically cropped to the visual side
  return (
    <div
      className={cn(
        common,
        densityOpacity[density],
        "absolute inset-y-0 end-0 w-[72%] max-w-md lg:w-[46%]",
      )}
      role="presentation"
      data-motif="hero"
      aria-hidden
      {...props}
    >
      <OrnamentFieldSvg />
    </div>
  );
}
