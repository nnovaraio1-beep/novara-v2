import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/server/admin/auth";
import PasswordForm from "./form";
export const dynamic = "force-dynamic";
export default async function ChangePasswordPage(){
  const admin=await getCurrentAdmin();
  if(!admin) redirect("/admin/login");
  return <main dir="rtl" lang="ar" style={{minHeight:"100vh",background:"#070c19",color:"#edf4ff",display:"grid",placeItems:"center",padding:24}}>
    <section style={{width:"100%",maxWidth:460,border:"1px solid #263b5a",borderRadius:20,background:"#0c1426",padding:30,boxSizing:"border-box"}}>
      <p style={{color:"#60a5fa",fontWeight:700,letterSpacing:3}} dir="ltr">NOVARA</p><h1 style={{fontSize:24}}>تغيير كلمة المرور</h1>
      <p style={{color:"#a9bfdc",lineHeight:1.8}}>{admin.mustChangePassword?"لحماية حساب الإدارة، اختر كلمة مرور خاصة بك قبل الدخول إلى لوحة التحكم.":"اختر كلمة مرور جديدة وآمنة لحسابك."}</p>
      <PasswordForm csrf={admin.csrfToken} first={admin.mustChangePassword}/>
    </section>
    <style>{`label{display:grid;gap:8px;font-size:14px}input:not([type=hidden]){border:1px solid #304561;background:#080e1c;color:white;border-radius:10px;padding:13px;direction:ltr}button{border:0;background:#246df0;color:white;padding:14px;border-radius:10px;cursor:pointer;font-weight:700}`}</style>
  </main>;
}
