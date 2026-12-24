"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { Check, Loader2, AlertTriangle, CreditCard, Landmark, FileText } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/pricing";
import type { Package } from "@/data/packages";
import type { Service } from "@/data/services";
import { ADDONS } from "@/data/addons";
import { POLICY_VERSION } from "@/data/legal";
import { CARD_PAYMENT_MAX_JOD } from "@/lib/payments/limits";

type Step = 0 | 1 | 2 | 3 | 4;
type Method = "online" | "bank_transfer" | "quotation";

function findItem(slug: string, services: Service[], packages: Package[]) {
  const p = packages.find((x) => x.slug === slug && (x.addToCart !== false || x.buyNow !== false));
  if (p) return { slug: p.slug, kind: "package" as const, price: p.price, billing: p.billingType, titleEn: p.titleEn, titleAr: p.titleAr };
  const s = services.find((x) => x.slug === slug && x.purchasable !== false);
  if (s) return { slug: s.slug, kind: "service" as const, price: s.price, billing: s.billingType, titleEn: s.titleEn, titleAr: s.titleAr };
  return null;
}

export function CheckoutFlow({ onlineAvailable, manualAvailable, services, packages }: { onlineAvailable: boolean; manualAvailable: boolean; services: Service[]; packages: Package[] }) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const router = useRouter();
  const cart = useCart();
  const ar = locale === "ar";
  const [step, setStep] = useState<Step>(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", company: "", country: "Jordan", city: "", address: "",
    billingState: "", billingPostcode: "", billingCountryCode: "JO", taxNumber: "", coupon: "", notes: "", acceptPolicies: false });

  const addonPrice = new Map(ADDONS.map((a) => [a.slug, a.price]));
  const rows = cart.lines.map((line) => ({ line, item: findItem(line.slug, services, packages) })).filter((r): r is { line: typeof r.line; item: NonNullable<ReturnType<typeof findItem>> } => Boolean(r.item));
  const hasSubscription = rows.some((r) => r.item.billing === "monthly");
  const requiresQuote = rows.some((r) => r.item.price === null);
  const subtotal = rows.reduce((s, { line, item }) => item.price === null ? s : s + item.price * line.quantity + line.addons.reduce((a, k) => a + (addonPrice.get(k) ?? 0), 0), 0);

  const exceedsCardLimit = subtotal > CARD_PAYMENT_MAX_JOD;
  const cardEligible = onlineAvailable && !hasSubscription && !requiresQuote && !exceedsCardLimit;
  const methods: Method[] = useMemo(() => {
    if (requiresQuote) return ["quotation"];
    const m: Method[] = [];
    if (onlineAvailable && !hasSubscription && !exceedsCardLimit) m.push("online");
    if (manualAvailable) m.push("bank_transfer");
    m.push("quotation");
    return m;
  }, [requiresQuote, onlineAvailable, manualAvailable, hasSubscription, exceedsCardLimit]);
  const [selectedMethod, setMethod] = useState<Method>(methods[0]);
  const method = methods.includes(selectedMethod) ? selectedMethod : methods[0];

  const steps = ["info", "review", "addons", "billing", "payment"] as const;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const canAdvance = step === 0 ? form.fullName.length > 1 && emailOk : step === 3 ? form.city.trim().length > 0 && form.country.trim().length > 0 &&
    (!cardEligible || (form.address.trim().length > 0 &&
      form.billingState.trim().length > 0 && form.billingPostcode.trim().length > 0 &&
      /^[A-Z]{2}$/.test(form.billingCountryCode.trim().toUpperCase()))) : true;

  async function submit() {
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/checkout/session", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale, acceptTerms: String(form.acceptPolicies), acceptPrivacy: String(form.acceptPolicies), acceptRefund: String(form.acceptPolicies), acceptDelivery: String(form.acceptPolicies), policyVersion: POLICY_VERSION, paymentMethod: method,
          lines: cart.lines.map((l) => ({ slug: l.slug, kind: findItem(l.slug, services, packages)?.kind ?? "package", quantity: l.quantity, addons: l.addons })) }) });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "billing_details_required") setError(t("errors.billing"));
        else if (data.error === "payment_limit_exceeded") setError(ar ? "الحد الأقصى للدفع بالبطاقة 1,000 دينار أردني. يرجى اختيار طلب عرض سعر." : "Card payments are limited to JOD 1,000 per transaction. Please request a quotation.");
        else if (data.error === "payment_session_failed") setError(t("errors.paymentSession"));
        else setError(data.error === "online_payment_unavailable" ? t("errors.unavailable") : t("errors.generic"));
        return;
      }
      cart.clear();
      if (data.mode === "online" && data.redirectUrl) { window.location.href = data.redirectUrl; return; }
      router.push(`/order/success?order=${encodeURIComponent(data.orderNumber)}&access=${encodeURIComponent(data.accessToken)}&mode=${data.mode}`);
    } catch { setError(t("errors.network")); }
    finally { setBusy(false); }
  }

  if (cart.ready && rows.length === 0) return (
    <div className="container-x section text-center"><h1 className="t-section font-[family-name:var(--font-display)]">{t("emptyTitle")}</h1><Link href="/store" className="btn btn-primary btn-lg mt-8">{t("browse")}</Link></div>
  );

  const field = (name: keyof typeof form, type = "text", required = false) => (
    <label className="block"><span className="t-label text-[var(--color-text-dim)]">{t(`fields.${name}`)}{required && " *"}</span>
      <input type={type} required={required} value={String(form[name])} onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
        className="mt-2 h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--color-bg)] px-4 text-[15px] outline-none focus:border-[var(--color-brand)]/60" /></label>
  );

  return (
    <div className="container-x section-sm">
      <h1 className="t-section font-[family-name:var(--font-display)]">{t("title")}</h1>
      <p className="mt-4 text-[var(--color-text-muted)]">{t("guestNotice")}</p>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <ol className="mb-10 flex flex-wrap gap-x-6 gap-y-2">
            {steps.map((s, i) => (<li key={s} className={`flex items-center gap-2 text-[14px] ${i === step ? "text-[var(--color-text)]" : "text-[var(--color-text-dim)]"}`}>
              <span className={`grid size-7 place-items-center rounded-full border text-[13px] ${i < step ? "border-transparent bg-[var(--color-brand)] text-white" : "border-[var(--border-hairline)]"}`}>{i < step ? <Check className="size-3.5" aria-hidden /> : i + 1}</span>{t(`steps.${s}`)}</li>))}
          </ol>
          <div className="card p-8">
            {step === 0 && <div className="grid gap-5 sm:grid-cols-2">{field("fullName", "text", true)}{field("email", "email", true)}{field("phone", "tel")}{field("company")}</div>}
            {step === 1 && <ul className="space-y-4">{rows.map(({ line, item }) => (<li key={line.slug} className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 last:border-0"><div><p className="font-semibold">{ar ? item.titleAr : item.titleEn}</p><p className="text-[13px] text-[var(--color-text-dim)]">{item.billing === "monthly" ? t("monthly") : t("oneTime")} · ×{line.quantity}</p></div><p className="shrink-0 font-semibold">{item.price === null ? t("quoteOnly") : formatPrice(item.price * line.quantity, locale)}</p></li>))}</ul>}
            {step === 2 && <div><p className="text-[var(--color-text-muted)]">{t("addonsBody")}</p><ul className="mt-6 space-y-3">{rows.flatMap(({ line }) => line.addons).length === 0 ? <li className="text-[var(--color-text-dim)]">{t("noAddons")}</li> : rows.flatMap(({ line }) => ADDONS.filter((a) => line.addons.includes(a.slug)).map((a) => (<li key={`${line.slug}-${a.slug}`} className="flex justify-between gap-4 text-[15px]"><span className="text-[var(--color-text-muted)]">{ar ? a.titleAr : a.titleEn}</span><span>{formatPrice(a.price, locale)}</span></li>)))}</ul></div>}
            {step === 3 && <div className="grid gap-5 sm:grid-cols-2">{field("country", "text", true)}{field("city", "text", true)}<div className="sm:col-span-2">{field("address", "text", cardEligible)}</div>
                {cardEligible && <>
                  <label className="block"><span className="t-label text-[var(--color-text-dim)]">{ar ? "المنطقة / المحافظة" : "State / region"} *</span><input required value={form.billingState} onChange={e => setForm(f => ({ ...f, billingState: e.target.value }))} className="mt-2 h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--color-bg)] px-4 text-[15px]" /></label>
                  <label className="block"><span className="t-label text-[var(--color-text-dim)]">{ar ? "الرمز البريدي" : "Postal code"} *</span><input required value={form.billingPostcode} onChange={e => setForm(f => ({ ...f, billingPostcode: e.target.value }))} className="mt-2 h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--color-bg)] px-4 text-[15px]" /></label>
                  <label className="block"><span className="t-label text-[var(--color-text-dim)]">{ar ? "رمز الدولة (حرفان)" : "ISO country code (2 letters)"} *</span><input maxLength={2} required value={form.billingCountryCode} onChange={e => setForm(f => ({ ...f, billingCountryCode: e.target.value.toUpperCase() }))} className="mt-2 h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--color-bg)] px-4 text-[15px]" /></label>
                </>}{field("taxNumber")}{field("coupon")}<label className="block sm:col-span-2"><span className="t-label text-[var(--color-text-dim)]">{t("fields.notes")}</span><textarea rows={4} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--color-bg)] p-4 text-[15px] outline-none focus:border-[var(--color-brand)]/60" /></label></div>}
            {step === 4 && <div>
              {hasSubscription && <p role="status" className="mb-6 text-[var(--color-text-muted)]">{ar ? "الدفع الإلكتروني والتجديد التلقائي غير متاحين للاشتراكات حالياً. يمكنك طلب عرض سعر أو اختيار التحويل البنكي إن كان متاحاً." : "Online payment and automatic renewal are unavailable for subscriptions. Request a quotation or choose bank transfer when available."}</p>}
              {onlineAvailable && exceedsCardLimit && !requiresQuote && <p role="status" className="mb-6 text-[var(--color-text-muted)]">{ar ? "الحد الأقصى للدفع بالبطاقة 1,000 دينار للعملية الواحدة. اختر طلب عرض سعر للمبالغ الأعلى." : "Card payments are limited to JOD 1,000 per transaction. Request a quotation for higher amounts."}</p>}
              {!onlineAvailable && !requiresQuote && <p className="mb-6 flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--color-surface)] p-4 text-[14px] leading-relaxed text-[var(--color-text-muted)]"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--color-text-dim)]" aria-hidden />{t("noGatewayNotice")}</p>}
              <fieldset className="space-y-3"><legend className="t-label mb-3 text-[var(--color-text-dim)]">{t("paymentMethod")}</legend>
                {methods.map((m) => { const Icon = m === "online" ? CreditCard : m === "bank_transfer" ? Landmark : FileText; return (
                  <label key={m} className={`flex cursor-pointer items-start gap-3.5 rounded-[var(--radius-md)] border p-4 transition ${method === m ? "border-[var(--color-brand)]/60 bg-[var(--color-brand)]/10" : "border-[var(--border-hairline)]"}`}>
                    <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="mt-1 accent-[var(--color-brand)]" /><Icon className="mt-0.5 size-4 shrink-0 text-[var(--color-brand-light)]" aria-hidden />
                    <span><span className="block font-semibold">{t(`methods.${m}.title`)}</span><span className="mt-1 block text-[14px] leading-relaxed text-[var(--color-text-muted)]">{t(`methods.${m}.body`)}</span></span></label>); })}
              </fieldset>
              <div className="mt-7"><label className="flex items-start gap-3 text-[14px] leading-relaxed text-[var(--color-text-muted)]"><input type="checkbox" required checked={form.acceptPolicies} onChange={(e) => setForm((f) => ({ ...f, acceptPolicies: e.target.checked }))} className="mt-1 size-4 shrink-0 accent-[var(--color-brand)]" /><span>{t("consentIntro")} <Link className="underline hover:text-[var(--color-text)]" href="/terms">{t("policyLinks.terms")}</Link>, <Link className="underline hover:text-[var(--color-text)]" href="/privacy">{t("policyLinks.privacy")}</Link>, <Link className="underline hover:text-[var(--color-text)]" href="/refund-policy">{t("policyLinks.refund")}</Link> {t("policyLinks.and")} <Link className="underline hover:text-[var(--color-text)]" href="/delivery-policy">{t("policyLinks.delivery")}</Link>.</span></label></div>
              {error && <p className="mt-6 rounded-[var(--radius-sm)] border border-red-500/40 bg-red-500/10 p-4 text-[14px] text-red-200">{error}</p>}
            </div>}
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6">
              <button onClick={() => setStep((s) => Math.max(0, s - 1) as Step)} disabled={step === 0} className="btn btn-ghost btn-md disabled:opacity-40">{t("back")}</button>
              {step < 4 ? <button onClick={() => setStep((s) => (s + 1) as Step)} disabled={!canAdvance} className="btn btn-primary btn-md disabled:opacity-40">{t("next")}</button>
                : <button onClick={submit} disabled={busy || !form.acceptPolicies} className="btn btn-primary btn-lg disabled:opacity-40">{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}{method === "quotation" ? t("submitQuote") : t("placeOrder")}</button>}
            </div>
          </div>
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start"><div className="glass rounded-[var(--radius-lg)] p-7">
          <h2 className="text-[19px] font-bold">{t("summary")}</h2>
          <ul className="mt-6 space-y-3 border-b border-[var(--border-hairline)] pb-6">{rows.map(({ line, item }) => (<li key={line.slug} className="flex justify-between gap-4 text-[14px]"><span className="text-[var(--color-text-muted)]">{ar ? item.titleAr : item.titleEn}</span><span className="shrink-0">{item.price === null ? t("quoteOnly") : formatPrice(item.price * line.quantity, locale)}</span></li>))}</ul>
          <div className="mt-6 flex items-baseline justify-between"><p className="t-label text-[var(--color-text-dim)]">{t("total")}</p><p className="text-gradient font-[family-name:var(--font-display)] text-[28px] font-extrabold">{requiresQuote ? t("quoteOnly") : formatPrice(subtotal, locale)}</p></div>
          <p className="mt-5 text-[13px] leading-relaxed text-[var(--color-text-dim)]">{t("serverPriceNotice")}</p>
        </div></aside>
      </div>
    </div>
  );
}
