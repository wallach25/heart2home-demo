import { writeFile } from "node:fs/promises";
import { sql } from "./db.js";
import { hashPassword, randomToken } from "./crypto.js";

const DEMO_FAMILY = "demo.family@heart2home.example";
const DEMO_WORKER = "demo.worker@heart2home.example";

async function localSecret(name) {
  const existing = globalThis[name];
  if (existing) return existing;
  const value = randomToken(12);
  globalThis[name] = value;
  if ((process.env.CURSOR_APP_ID || "").trim() === "") {
    const current = globalThis.__h2hLocalSecrets || {};
    current[name] = value;
    globalThis.__h2hLocalSecrets = current;
    await writeFile("/tmp/h2h-local-secrets.json", JSON.stringify(current, null, 2)).catch(() => undefined);
  }
  return value;
}

export async function demoFamilyPassword() {
  return process.env.HEART2HOME_DEMO_FAMILY_PASSWORD?.trim() || localSecret("HEART2HOME_DEMO_FAMILY_PASSWORD");
}

export async function demoWorkerPassword() {
  return process.env.HEART2HOME_DEMO_WORKER_PASSWORD?.trim() || localSecret("HEART2HOME_DEMO_WORKER_PASSWORD");
}

export async function adminPassword() {
  const fromEnv = process.env.HEART2HOME_ADMIN_PASSWORD?.trim() || "";
  if (fromEnv) return fromEnv;
  if ((process.env.CURSOR_APP_ID || "").trim() !== "") return "";
  return localSecret("HEART2HOME_ADMIN_PASSWORD");
}

export async function ensureReady() {
  if (globalThis.__h2hReady) return globalThis.__h2hReady;
  globalThis.__h2hReady = (async () => {
    const familyPassword = await demoFamilyPassword();
    const workerPassword = await demoWorkerPassword();
    if (familyPassword) {
      await sql("update users set password_hash = $1 where email = $2", [await hashPassword(familyPassword), DEMO_FAMILY]);
    }
    if (workerPassword) {
      await sql("update users set password_hash = $1 where email = $2", [await hashPassword(workerPassword), DEMO_WORKER]);
    }
  })().catch((error) => {
    globalThis.__h2hReady = undefined;
    throw error;
  });
  return globalThis.__h2hReady;
}
