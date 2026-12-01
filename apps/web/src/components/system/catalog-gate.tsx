"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import {
  isCatalogReady,
  isCatalogReadyOnServer,
  subscribeCatalogReady,
} from "@/features/products/catalog-ready";

function CatalogLoading() {
  return (
    <PageContainer
      width="wide"
      className="space-y-4 py-8"
      aria-busy="true"
      aria-label="جاري التحميل"
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-11 w-full max-w-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </PageContainer>
  );
}

/** Renders children only once the real catalog is loaded (no demo flash). */
export function CatalogGate({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(
    subscribeCatalogReady,
    isCatalogReady,
    isCatalogReadyOnServer,
  );
  return ready ? <>{children}</> : <CatalogLoading />;
}
