import { requireDb } from "@/server/db";

function validLength(plain: string) {
  return new TextEncoder().encode(plain).length <= 72 && !plain.includes("\0");
}

/** PostgreSQL pgcrypto bcrypt cost 12; no native Worker addon or plaintext storage. */
export async function hashPassword(plain: string): Promise<string> {
  if (plain.length < 12 || !validLength(plain)) throw new Error("Invalid password length.");
  const [row] = await requireDb().$queryRaw<{hash: string}[]>`SELECT crypt(${plain}, gen_salt('bf',12)) AS hash`;
  return row.hash;
}

export async function verifyPassword(storedHash: string, plain: string): Promise<boolean> {
  if (!validLength(plain)) return false;
  if (!/^\$2[aby]\$12\$[A-Za-z0-9./]{53}$/.test(storedHash)) return false;
  const [row] = await requireDb().$queryRaw<{valid: boolean}[]>`SELECT crypt(${plain}, ${storedHash}) = ${storedHash} AS valid`;
  return row?.valid === true;
}

export function passwordIssues(plain: string): string[] {
  const issues: string[] = [];
  if (plain.length < 12 || !validLength(plain)) issues.push("Use 12–72 bytes.");
  if (!/[a-z]/.test(plain) || !/[A-Z]/.test(plain)) issues.push("Mix upper and lower case.");
  if (!/[0-9]/.test(plain)) issues.push("Include a number.");
  return issues;
}
