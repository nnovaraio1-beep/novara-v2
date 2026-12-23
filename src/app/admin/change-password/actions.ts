"use server";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/server/admin/auth";
import { assertCsrf } from "@/server/admin/csrf";
import { db } from "@/server/db";
import { hashPassword, passwordIssues, verifyPassword } from "@/server/admin/password";
import { clearSessionCookie } from "@/server/admin/session";

export async function changePasswordAction(_prev: {error?:string}, form: FormData): Promise<{error?:string}> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  await assertCsrf(String(form.get("csrf") ?? ""));
  const password = String(form.get("password") ?? "");
  if (password !== String(form.get("confirm") ?? "")) return {error:"كلمتا المرور غير متطابقتين."};
  if (passwordIssues(password).length) return {error:"استخدم 12 حرفاً على الأقل، وأحرفاً كبيرة وصغيرة وأرقاماً، وبحد أقصى 72 بايت."};
  const user = await db.adminUser.findUnique({where:{id:admin.id}});
  if (!user || !user.isActive) redirect("/admin/login");
  if (!user.mustChangePassword && !await verifyPassword(user.passwordHash, String(form.get("current") ?? ""))) return {error:"كلمة المرور الحالية غير صحيحة."};
  if (await verifyPassword(user.passwordHash, password)) return {error:"اختر كلمة مرور مختلفة."};
  const passwordHash = await hashPassword(password);
  await db.$transaction(async tx => {
    await tx.adminUser.update({where:{id:admin.id,passwordHash:user.passwordHash},data:{passwordHash,mustChangePassword:false,failedAttempts:0,lockedUntil:null}});
    await tx.session.updateMany({where:{userId:admin.id,revokedAt:null},data:{revokedAt:new Date()}});
    await tx.auditLog.create({data:{actorId:admin.id,actorEmail:admin.email,action:"password_changed"}});
  });
  await clearSessionCookie();
  redirect("/admin/login");
}
