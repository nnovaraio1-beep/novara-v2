"use client";
import { useCart } from "@/lib/cart";
import { useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Service } from "@/data/services";
export function ServiceBuyButton({ service }: { service: Service }) {
  const cart = useCart(); const router = useRouter(); const ar = useLocale() === "ar";
  if (service.purchasable === false || service.price === null || service.billingType !== "once") return null;
  return <button type="button" className="btn btn-primary btn-lg w-full" disabled={!cart.ready} onClick={() => { cart.add({slug: service.slug, quantity: 1, addons: [], billing: service.billingType}); router.push("/cart"); }}>{ar ? "اطلب الخدمة الآن" : "Order now"}</button>;
}
