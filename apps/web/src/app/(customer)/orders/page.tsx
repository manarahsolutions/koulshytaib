import { redirect } from "next/navigation";

/** No order history page for guests — send them to order tracking. */
export default function OrdersPage() {
  redirect("/orders/track");
}
