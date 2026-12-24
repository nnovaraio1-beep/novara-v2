import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { hyperpayOrigin, hyperpayMode } from "./providers/hyperpay";

const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type CheckoutSummary = { orderNumber: string; amountFils: number };

export function hyperpayWidget(action: URL, sessionId: string, integrity: string, locale: "ar" | "en", summary?: CheckoutSummary) {
  const HYPERPAY_ORIGIN = hyperpayOrigin();
  const live = hyperpayMode() === "live";
  const ar = locale === "ar";
  const nonce = randomBytes(18).toString("base64");
  const amount = summary ? (summary.amountFils / 1000).toFixed(2) : "";
  const t = ar ? {
    title: live ? "إتمام الدفع" : "دفع تجريبي فقط", subtitle: live ? "أكمل طلبك بأمان باستخدام بطاقتك البنكية." : "استخدم بطاقة اختبار فقط.",
    total: "المبلغ المستحق", order: "رقم الطلب", once: "دفعة واحدة، دون تجديد تلقائي", secure: "دفع آمن",
    card: "بيانات البطاقة", cardCopy: "يتم التعرف على نوع بطاقتك تلقائياً عند إدخال الرقم.",
    protected: "يُعالج الدفع عبر HyperPay", verify: "تحقق من حالة الدفع", help: "تحتاج مساعدة؟", contact: "تواصل معنا",
    privacy: "الخصوصية", refund: "سياسة الاسترداد", back: "العودة إلى المتجر", note: "لا تُخزّن NOVARA بيانات بطاقتك.",
  } : {
    title: live ? "Complete your payment" : "Test payment only", subtitle: live ? "Complete your order securely using your bank card." : "Use test cards only.",
    total: "Total due", order: "Order number", once: "One-time payment, no automatic renewal", secure: "Secure checkout",
    card: "Card details", cardCopy: "Your card brand is detected automatically as you enter its number.",
    protected: "Payments processed by HyperPay", verify: "Check payment status", help: "Need assistance?", contact: "Contact us",
    privacy: "Privacy", refund: "Refund policy", back: "Back to store", note: "NOVARA does not store your card details.",
  };
  const payLabel = `${ar ? "ادفع الآن" : "Pay now"}${summary ? ` · ${amount} JOD` : ""}`;
  return new NextResponse(`<!doctype html>
<html lang="${locale}" dir="${ar ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<meta name="color-scheme" content="dark light"><title>NOVARA — Payment</title>
<style>
*{box-sizing:border-box}html{min-height:100%;background:#07101e}body{margin:0;min-height:100vh;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:#eef5ff;background:radial-gradient(ellipse at 10% 0%,#143768 0,transparent 43%),radial-gradient(ellipse at 95% 80%,#10284b 0,transparent 42%),#07101e;line-height:1.55}
a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}a:focus-visible{outline:3px solid #64b8ff;outline-offset:4px}
.shell{max-width:1120px;margin:auto;padding:24px 32px 32px}.top{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-bottom:24px;border-bottom:1px solid #fff2}.brand{display:flex;align-items:center;min-width:0}.brand img{width:190px;height:auto;max-width:100%;object-fit:contain}.safe{display:flex;align-items:center;gap:8px;color:#bdeedb;font-size:13px;font-weight:650;white-space:nowrap}.lock{width:12px;height:12px;border:1.7px solid currentColor;border-radius:3px;position:relative;display:inline-block;flex:none;margin-top:4px}.lock:before{content:"";position:absolute;width:6px;height:6px;border:1.5px solid currentColor;border-bottom:0;top:-7px;left:1.3px;border-radius:4px 4px 0 0}
.layout{display:grid;grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr);gap:48px;align-items:start;padding:64px 0 40px}.intro{padding:18px 0}.back{font-size:13px;color:#a4bedf}.back span{display:inline-block;margin-inline-end:7px}.headline{font-size:clamp(30px,4vw,49px);line-height:1.18;letter-spacing:-.035em;margin:27px 0 14px;font-weight:750}.subtitle{color:#a8bbd4;font-size:16px;margin:0;max-width:370px}.summary{margin-top:36px;padding:26px;border:1px solid #ffffff26;border-radius:22px;background:linear-gradient(140deg,#ffffff11,#ffffff04);box-shadow:0 18px 50px #0002}.muted{color:#a9bdd8;font-size:13px}.amount{display:flex;gap:12px;align-items:baseline;direction:ltr;justify-content:${ar ? "flex-end" : "flex-start"};margin:6px 0 15px}.amount strong{font-size:clamp(32px,5vw,48px);font-weight:750;letter-spacing:-.05em;line-height:1.2;font-variant-numeric:tabular-nums}.currency{color:#88bfff;font-size:17px;font-weight:700}.order{display:flex;justify-content:space-between;gap:12px;padding:17px 0 0;border-top:1px solid #ffffff20;align-items:center;flex-wrap:wrap}.order b{font-size:13px;direction:ltr;overflow-wrap:anywhere}.once{color:#8fa9c8;font-size:13px;margin-top:16px}.support{color:#a8bbd4;margin-top:24px;font-size:13px}.support a{color:#8ecaff;font-weight:650;margin-inline-start:5px}
.payment{background:#f8fbff;color:#16243b;border-radius:26px;box-shadow:0 24px 80px #0005;border:1px solid #d8e3f1;padding:32px;min-width:0}.payment-head{display:flex;justify-content:space-between;align-items:flex-start;gap:15px;border-bottom:1px solid #dfe7f0;padding-bottom:22px;margin-bottom:22px}.payment h2{font-size:23px;line-height:1.25;margin:0 0 8px;letter-spacing:-.025em}.payment p{margin:0;color:#5a6a80;font-size:13px}.brands{display:flex;direction:ltr;gap:6px;align-items:center;flex:none}.brand-pill{border:1px solid #d9e2ee;background:white;border-radius:7px;padding:6px 9px;font-size:11px;font-weight:850;color:#193a82}.mc{font-weight:700;color:#25314a}
.widget{min-width:0;direction:ltr;color:#17243a;position:relative}.widget .wpwl-container{max-width:100%!important;margin:0!important}.widget .wpwl-form{max-width:100%!important;margin:0!important;box-shadow:none!important;background:transparent!important;border:0!important;padding:0!important}.widget .wpwl-label{color:#30435c;font-weight:650;font-size:13px}.widget .wpwl-control{border-radius:9px!important;border-color:#cad6e5!important;background:#fff!important;box-shadow:none!important}.widget .wpwl-control:focus{border-color:#297bfa!important;outline:2px solid #b0d2ff!important}.widget .wpwl-button-pay{background:#1761e9!important;border:1px solid #1761e9!important;border-radius:11px!important;color:white!important;font-weight:750!important;min-height:48px;width:100%;box-shadow:0 8px 18px #1761e926;transition:background .15s ease}.widget .wpwl-button-pay:hover{background:#0c4dce!important}.widget .wpwl-hint{font-size:12px!important}.widget .wpwl-hint,.widget .wpwl-has-error{overflow-wrap:anywhere}
.payment-foot{border-top:1px solid #dfe7f0;margin-top:20px;padding-top:20px}.provider{display:flex;align-items:center;gap:8px;color:#47617d;font-size:13px;font-weight:650}.provider .lock{color:#168160}.payment-foot p{margin-top:8px}.status{display:inline-block;margin-top:17px;color:#1555bd;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px}.bottom{display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;border-top:1px solid #fff2;padding:21px 0 5px;color:#91a7c4;font-size:12px}.links{display:flex;gap:18px;flex-wrap:wrap}
@media(max-width:780px){.shell{padding:19px 18px 25px}.top{padding-bottom:19px}.brand img{width:155px}.layout{grid-template-columns:1fr;gap:23px;padding:22px 0 30px}.intro{padding:0}.headline{margin:18px 0 10px;font-size:33px}.summary{padding:20px;margin-top:20px}.amount strong{font-size:38px}.support{margin-top:15px}.payment{padding:24px;border-radius:21px}.payment-head{gap:10px}.payment h2{font-size:21px}}
@media(max-width:380px){.shell{padding-inline:12px}.brand img{width:128px}.safe{font-size:11px}.payment{padding:18px}.payment-head{flex-wrap:wrap}.brands{margin-top:3px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}

/* Keep the card fields and brand identification inside the provider widget. */
.payment{background:#fff;padding:36px;border-radius:24px;color:#14243c;box-shadow:0 24px 80px #0005}
.payment-head{margin-bottom:24px;padding-bottom:20px}
.payment h2{font-size:25px;font-weight:750}
.payment p{font-size:14px;line-height:1.6;color:#53657d}
.widget .wpwl-form-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:17px;align-items:start;direction:${ar ? "rtl" : "ltr"}}
.widget .wpwl-form-card::before,.widget .wpwl-form-card::after{display:none}
.widget .wpwl-form-card > *{grid-column:1/-1;min-width:0}
.widget .wpwl-form-card > .wpwl-group{width:100%!important;float:none!important;clear:none!important;margin:0!important;min-width:0}
.widget .wpwl-form-card > .wpwl-group-cardNumber{order:1}
.widget .wpwl-form-card > .wpwl-group-cardHolder{order:2}
.widget .wpwl-form-card > .wpwl-group-expiry{grid-column:1;order:3}
.widget .wpwl-form-card > .wpwl-group-cvv{grid-column:2;order:3}
.widget .wpwl-form-card > .wpwl-group-submit{order:5}
.widget .wpwl-form-card .wpwl-wrapper{width:100%!important;float:none!important;min-width:0}
.widget .wpwl-form-card .wpwl-label{width:100%!important;float:none!important;text-align:start;font-size:14px;line-height:1.4;margin:0 0 8px}
.widget .wpwl-form-card .wpwl-control{height:52px!important;min-height:52px!important;width:100%!important;border:1px solid #c8d4e2!important;border-radius:12px!important;font-size:16px!important}
.widget .wpwl-form-card .wpwl-control-cardNumber,.widget .wpwl-form-card .wpwl-control-expiry,.widget .wpwl-form-card .wpwl-control-cvv{direction:ltr;text-align:left}
.widget .wpwl-form-card .wpwl-button-pay{min-height:56px;border-radius:12px!important;background:linear-gradient(120deg,#1761e9,#1247c7)!important;font-size:16px!important;font-weight:750!important;white-space:normal}
.widget .wpwl-form-card .wpwl-button-pay:disabled{opacity:.6;cursor:not-allowed}
.widget .wpwl-form-card .wpwl-hint{line-height:1.5}
.payment-foot{margin-top:24px;padding-top:18px}
@media(max-width:780px){.payment{padding:24px}.headline{font-size:30px}.layout{gap:18px}.summary{padding:16px;margin-top:17px}.order{padding-top:12px}.once{margin-top:10px}.payment-head{margin-bottom:18px;padding-bottom:16px}.payment h2{font-size:22px}.widget .wpwl-form-card{gap:14px}}
@media(max-width:380px){.payment{padding:17px}.widget .wpwl-form-card{gap:12px}.widget .wpwl-form-card .wpwl-label{font-size:12px}.payment p{font-size:13px}}
@media(max-width:320px){.widget .wpwl-form-card > .wpwl-group-expiry,.widget .wpwl-form-card > .wpwl-group-cvv{grid-column:1/-1}}
</style>
</head><body>
<div class="shell">
<header class="top"><a class="brand" href="/${locale}" aria-label="NOVARA"><img src="/brand/novara-logo.png" alt="NOVARA"></a><div class="safe"><span class="lock" aria-hidden="true"></span>${t.secure}</div></header>
<main class="layout">
<section class="intro"><a class="back" href="/${locale}/store"><span aria-hidden="true">${ar ? "→" : "←"}</span>${t.back}</a><h1 class="headline">${t.title}</h1><p class="subtitle">${t.subtitle}</p>
${summary ? `<div class="summary"><div class="muted">${t.total}</div><div class="amount"><strong>${escape(amount)}</strong><span class="currency">JOD</span></div><div class="order"><span class="muted">${t.order}</span><b>${escape(summary.orderNumber)}</b></div><div class="once">${t.once}</div></div>` : ""}
<p class="support">${t.help} <a href="/${locale}/contact">${t.contact}</a></p></section>
<section class="payment" aria-labelledby="card-title"><header class="payment-head"><div><h2 id="card-title">${t.card}</h2><p>${t.cardCopy}</p></div></header>
<div class="widget"><form action="${escape(action.href)}" class="paymentWidgets" data-brands="VISA MASTER"></form></div>
<script nonce="${nonce}">var wpwlOptions = { paymentTarget: "_top", locale: "${locale}", style: "logos", brandDetection: true, brandDetectionType: "binlist", imageStyle: "svg", labels: { submit: ${JSON.stringify(payLabel)} } };</script>
<script nonce="${nonce}" src="${HYPERPAY_ORIGIN}/v1/paymentWidgets.js?checkoutId=${encodeURIComponent(sessionId)}" integrity="${escape(integrity)}" crossorigin="anonymous"></script>
<footer class="payment-foot"><div class="provider"><span class="lock" aria-hidden="true"></span>${t.protected}</div><p>${t.note}</p><a class="status" href="${escape(action.href)}">${t.verify}</a></footer></section>
</main><footer class="bottom"><span>© ${new Date().getFullYear()} NOVARA Digital Solutions</span><div class="links"><a href="/${locale}/privacy">${t.privacy}</a><a href="/${locale}/refund-policy">${t.refund}</a></div></footer>
</div></body></html>`, {
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}' 'strict-dynamic'; style-src 'unsafe-inline' ${HYPERPAY_ORIGIN}; img-src 'self' data: ${HYPERPAY_ORIGIN}; connect-src ${HYPERPAY_ORIGIN}; frame-src ${HYPERPAY_ORIGIN}; form-action 'self' ${HYPERPAY_ORIGIN}; base-uri 'none'; frame-ancestors 'none'`,
    },
  });
}
