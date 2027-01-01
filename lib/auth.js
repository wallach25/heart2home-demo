import { sql } from "./db.js";
import { hashPassword, newId, randomToken, safeEqual, sha256, verifyPassword } from "./crypto.js";
import { clearCookie, cookieHeader, json, readCookie } from "./http.js";
import { adminPassword, ensureReady } from "./ready.js";

const SESSION_COOKIE = "h2h_session";
const ADMIN_COOKIE = "h2h_admin";
const SESSION_DAYS = 30;

export async function currentUser(request) {
  await ensureReady();
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const rows = await sql(
    `select u.id, u.email, u.role, u.status
     from sessions s
     join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [sha256(token)],
  );
  const user = rows[0];
  if (!user || user.status !== "active") return null;
  return user;
}

export async function requireUser(request, role) {
  const user = await currentUser(request);
  if (!user) return { error: json({ error: "login_required" }, 401) };
  if (role && user.role !== role) return { error: json({ error: "wrong_role" }, 403) };
  return { user };
}

export async function createSession(userId) {
  const token = randomToken();
  await sql(
    "insert into sessions (id, user_id, token_hash, expires_at) values ($1, $2, $3, now() + interval '30 days')",
    [newId(), userId, sha256(token)],
  );
  return cookieHeader(SESSION_COOKIE, token, SESSION_DAYS * 24 * 60 * 60);
}

export async function destroySession(request) {
  const token = readCookie(request, SESSION_COOKIE);
  if (token) await sql("delete from sessions where token_hash = $1", [sha256(token)]);
  return clearCookie(SESSION_COOKIE);
}

export async function loginWithPassword(email, password) {
  await ensureReady();
  const rows = await sql("select id, email, password_hash, role, status from users where email = $1", [email]);
  const user = rows[0];
  if (!user || user.status !== "active") return null;
  if (!(await verifyPassword(password, user.password_hash))) return null;
  return user;
}

export async function createUser({ email, password, role, displayName }) {
  const id = newId();
  await sql(
    "insert into users (id, email, password_hash, role, status, consent_at) values ($1, $2, $3, $4, 'active', now())",
    [id, email, await hashPassword(password), role],
  );
  if (role === "family") {
    await sql(
      "insert into family_profiles (user_id, display_name, city, province, about) values ($1, $2, '', '', '')",
      [id, displayName],
    );
  } else {
    await sql(
      `insert into worker_profiles
        (user_id, display_name, categories, languages, availability, city, province, service_area, bio, photo_path)
       values ($1, $2, '{}', '{}', '{}', '', '', '', '', '')`,
      [id, displayName],
    );
  }
  return { id, email, role, status: "active" };
}

export async function isAdmin(request) {
  await ensureReady();
  const token = readCookie(request, ADMIN_COOKIE);
  if (!token) return false;
  const rows = await sql("select id from admin_sessions where token_hash = $1 and expires_at > now()", [sha256(token)]);
  return rows.length > 0;
}

export async function adminLogin(password) {
  const expected = await adminPassword();
  if (!expected || !safeEqual(password, expected)) return null;
  const token = randomToken();
  await sql(
    "insert into admin_sessions (id, token_hash, expires_at) values ($1, $2, now() + interval '12 hours')",
    [newId(), sha256(token)],
  );
  return cookieHeader(ADMIN_COOKIE, token, 12 * 60 * 60);
}

export async function adminLogout(request) {
  const token = readCookie(request, ADMIN_COOKIE);
  if (token) await sql("delete from admin_sessions where token_hash = $1", [sha256(token)]);
  return clearCookie(ADMIN_COOKIE);
}

export async function profileFor(user) {
  if (user.role === "family") {
    const rows = await sql("select * from family_profiles where user_id = $1", [user.id]);
    return rows[0] || null;
  }
  const rows = await sql("select * from worker_profiles where user_id = $1", [user.id]);
  return rows[0] || null;
}
