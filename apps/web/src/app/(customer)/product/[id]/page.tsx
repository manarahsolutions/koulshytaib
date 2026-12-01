import { ProductDetailClient } from "@/components/product/product-detail-client";
/** Products live in the database; pages render on demand, none prebuilt. */
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

export default function ProductPage() {
  return <ProductDetailClient />;
}
