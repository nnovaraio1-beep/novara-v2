"use client";
import { useActionState } from "react";
import { changePasswordAction } from "./actions";

export default function PasswordForm({csrf, first}:{csrf:string;first:boolean}) {
  const [state,action,pending] = useActionState(changePasswordAction,{});
  return <form action={action} style={{display:"grid",gap:18}}>
    <input type="hidden" name="csrf" value={csrf}/>
    {!first && <label>كلمة المرور الحالية<input type="password" name="current" required autoComplete="current-password"/></label>}
    <label>كلمة المرور الجديدة<input type="password" name="password" required minLength={12} autoComplete="new-password"/></label>
    <label>تأكيد كلمة المرور<input type="password" name="confirm" required minLength={12} autoComplete="new-password"/></label>
    {state.error && <p role="alert" style={{color:"#fca5a5"}}>{state.error}</p>}
    <button type="submit" disabled={pending}>{pending?"جارٍ الحفظ...":"حفظ كلمة المرور"}</button>
  </form>;
}
