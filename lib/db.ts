import { PrismaClient } from "@prisma/client";
import { scrypt, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
const g = globalThis as typeof globalThis & { studio?: PrismaClient };
export const db = (g.studio ??= new PrismaClient());
const derive = promisify(scrypt);
export async function hash(
  password: string,
  salt = randomBytes(16).toString("hex"),
) {
  const value = (await derive(password, salt, 64)) as Buffer;
  return salt + ":" + value.toString("hex");
}
export async function matches(password: string, encoded: string) {
  const value = await hash(password, encoded.split(":")[0]);
  return (
    encoded.length === value.length &&
    timingSafeEqual(Buffer.from(value), Buffer.from(encoded))
  );
}
export const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
