import { createPublicKey, verify } from "crypto";

/**
 * The studio computer signs its project updates with a private key that never
 * leaves it. This is only the public half: it can check a signature, not make one.
 */
const STUDIO_PUBLIC_KEY = "MCowBQYDK2VwAyEAWT0NMGqpcAO9GnnZQtCsX2kbXpvADWM2GJtxbVOlJkI=";
const MAX_AGE_MS = 5 * 60 * 1000;

export function isFromStudio(body: string, time: string | null, signature: string | null): boolean {
  if (!time || !signature || !/^\d{13}$/.test(time)) return false;
  if (Math.abs(Date.now() - Number(time)) > MAX_AGE_MS) return false;
  try {
    return verify(
      null,
      Buffer.from(`buzz-projects.${time}.${body}`),
      createPublicKey({
        key: Buffer.from(process.env["PROJECTS_PUBLIC_KEY"] || STUDIO_PUBLIC_KEY, "base64"),
        format: "der",
        type: "spki",
      }),
      Buffer.from(signature, "base64")
    );
  } catch {
    return false;
  }
}
