import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CheckoutFlow } from "@/components/checkout-flow";
import { onlinePaymentAvailable, manualPaymentEnabled } from "@/lib/payments/registry";
import { NOINDEX_METADATA } from "@/lib/seo";

import { getPublicServices } from "@/server/service-catalog";
import { getPublicPackages } from "@/server/package-catalog";
export const dynamic = "force-dynamic";
export const metadata = NOINDEX_METADATA;

export default async function CheckoutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  // Availability decided on the SERVER; the browser never guesses whether a gateway exists.
  return <CheckoutFlow services={await getPublicServices()} packages={await getPublicPackages()} onlineAvailable={onlinePaymentAvailable()} manualAvailable={manualPaymentEnabled()} />;
}
