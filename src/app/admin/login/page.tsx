"use client";
import { useActionState, useState } from "react";
import { loginAction, type LoginState } from "./actions";
import { ShieldCheck, Loader2, ArrowLeft, LockKeyhole } from "lucide-react";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [ar, setAr] = useState(true);
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const error = state.error && (state.error.includes("database") ? t("لوحة الإدارة قيد التهيئة. يرجى المحاولة لاحقاً.", "Administration setup is not complete. Please try again later.") : state.error.includes("Too many") || state.error.includes("locked") ? t("محاولات كثيرة. يرجى الانتظار والمحاولة مجدداً.", "Too many attempts. Please try again later.") : t("تعذر تسجيل الدخول. تحقق من بياناتك.", "Unable to sign in. Check your credentials."));
  return (
    <main dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"} className="nv-admin-login">
      <header className="nv-admin-login-top">
        <a href={ar ? "/ar" : "/en"} className="nv-admin-return"><ArrowLeft size={16} aria-hidden />{t("العودة للموقع", "Back to website")}</a>
        <button type="button" onClick={() => setAr(!ar)} className="nv-admin-lang">{ar ? "English" : "العربية"}</button>
      </header>
      <section className="nv-admin-login-box">
        <div className="nv-admin-brand" dir="ltr"><ShieldCheck size={28} color="#398bff" aria-hidden /><div><strong>NOVARA</strong><span>ADMINISTRATION</span></div></div>
        <h1>{t("لوحة إدارة نوفارا", "Welcome to NOVARA")}</h1>
        <p>{t("سجّل الدخول لإدارة خدمات الشركة وباقاتها وطلبات العملاء.", "Sign in to manage company services, packages and customer requests.")}</p>
        <form action={action}>
          <label>{t("البريد الإلكتروني", "Email address")}<input name="email" type="email" dir="ltr" required autoComplete="username" placeholder="name@example.com" /></label>
          <label>{t("كلمة المرور", "Password")}<input name="password" type="password" dir="ltr" required autoComplete="current-password" /></label>
          {error && <p role="alert" className="nv-admin-error">{error}</p>}
          <button type="submit" disabled={pending} className="nv-admin-submit">{pending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <LockKeyhole size={17} aria-hidden />}{t("تسجيل الدخول", "Sign in")}</button>
        </form>
        <div className="nv-admin-protected"><LockKeyhole size={14} aria-hidden />{t("وصول مخصص لفريق نوفارا فقط", "Restricted to authorized NOVARA staff")}</div>
      </section>
      <footer>NOVARA DIGITAL SOLUTIONS</footer>
      <style>{`
        .nv-admin-login{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;padding:90px 24px 80px;background:radial-gradient(ellipse at 85% 10%,#142c52 0,transparent 50%),radial-gradient(ellipse at 20% 100%,#102344 0,transparent 52%),#070b17;color:#edf4ff;font-family:system-ui,sans-serif}
        .nv-admin-login-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:24px max(24px,5vw)}
        .nv-admin-return,.nv-admin-lang{color:#a9bfdc;display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-size:14px}.nv-admin-lang{border:1px solid #2a4266;border-radius:9px;padding:8px 16px;background:transparent;cursor:pointer}
        .nv-admin-login-box{width:100%;max-width:445px;border:1px solid #263b5a;background:#0c1426;box-shadow:0 30px 100px #0007;border-radius:24px;padding:36px}
        .nv-admin-brand{display:flex;align-items:center;gap:12px;margin-bottom:27px}.nv-admin-brand strong{display:block;letter-spacing:3px;font-size:20px;line-height:1.2}.nv-admin-brand span{display:block;color:#8499b6;letter-spacing:2px;font-size:9px;margin-top:4px}
        .nv-admin-login-box h1{font-size:25px;line-height:1.5;margin:0;font-weight:750}.nv-admin-login-box>p{font-size:14px;line-height:1.8;color:#9db0cb;margin:7px 0 28px}
        .nv-admin-login-box form{display:grid;gap:19px}.nv-admin-login-box label{display:grid;gap:8px;color:#bfcee2;font-size:13px;font-weight:600}.nv-admin-login-box input{width:100%;padding:0 14px;height:49px;background:#080e1c;border:1px solid #304561;border-radius:10px;color:white;font-size:15px;outline:none;box-sizing:border-box}.nv-admin-login-box input:focus{border-color:#4d94ff;box-shadow:0 0 0 3px #398bff22}
        .nv-admin-submit{display:flex;align-items:center;justify-content:center;gap:10px;height:50px;border:0;border-radius:10px;background:#246df0;color:white;font-weight:700;font-size:15px;cursor:pointer}.nv-admin-submit:disabled{opacity:.65;cursor:wait}
        .nv-admin-error{font-size:13px;color:#fecaca;background:#ef444416;border:1px solid #ef444442;border-radius:9px;padding:12px;margin:0}
        .nv-admin-protected{margin-top:25px;padding-top:20px;border-top:1px solid #253750;display:flex;gap:7px;justify-content:center;color:#91a5c2;font-size:12px}
        .nv-admin-login footer{position:absolute;bottom:28px;font-size:10px;color:#7990ae;letter-spacing:2px}@media(max-width:460px){.nv-admin-login-box{padding:26px 22px}.nv-admin-login-box h1{font-size:22px}}
      `}</style>
    </main>
  );
}
