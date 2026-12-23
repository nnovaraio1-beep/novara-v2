import { requireDb } from "@/server/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_req: Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null,{status:404});
  const row=await requireDb().serviceImage.findUnique({where:{id}});
  if (!row || !["image/png","image/jpeg","image/webp"].includes(row.mimeType)) return new Response(null,{status:404});
  return new Response(new Uint8Array(row.data),{headers:{"Content-Type":row.mimeType,"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'","Content-Disposition":"inline"}});
}
