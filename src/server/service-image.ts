import { ValidationError } from "@/lib/validate";
import { requireDb } from "@/server/db";
import { randomUUID } from "node:crypto";
const fail = (message: string): never => { throw new ValidationError([{path:"imageFile",message}]); };
export async function saveServiceImage(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (file.size > 2 * 1024 * 1024) return fail("Maximum image size is 2 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const png = bytes.length >= 24 && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
  const jpeg = bytes.length >= 4 && bytes[0]===255 && bytes[1]===216 && bytes[bytes.length-2]===255 && bytes[bytes.length-1]===217;
  const webp = bytes.length >= 16 && Buffer.from(bytes.subarray(0,4)).toString()==="RIFF" && Buffer.from(bytes.subarray(8,12)).toString()==="WEBP";
  const mimeType = png ? "image/png" : jpeg ? "image/jpeg" : webp ? "image/webp" : undefined;
  if (!mimeType || file.type !== mimeType) return fail("Choose a PNG, JPEG or WebP image.");
  const id = randomUUID();
  await requireDb().serviceImage.create({data:{id,data:bytes,mimeType}});
  return "/api/media/service-images/" + id;
}
