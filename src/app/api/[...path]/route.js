import { sql } from "../../../lib/db.js";
import {
  adminLogin,
  adminLogout,
  createSession,
  createUser,
  currentUser,
  destroySession,
  isAdmin,
  loginWithPassword,
  profileFor,
  requireUser,
} from "../../../lib/auth.js";
import { hashPassword, newId, randomToken, sha256 } from "../../../lib/crypto.js";
import {
  asArray,
  asInt,
  cleanMultiline,
  cleanText,
  json,
  mutationGuard,
  readJson,
} from "../../../lib/http.js";
import { ensureReady } from "../../../lib/ready.js";
import { allowAuthAttempt } from "../../../lib/rate-limit.js";

const CATEGORIES = new Set(["caregiver", "childcare", "housekeeper", "tutor"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function pathOf(params) {
  return (params.path || []).join("/");
}

async function workerCard(row, familyId) {
  let saved = false;
  if (familyId) {
    const fav = await sql("select 1 from favorites where family_id = $1 and worker_id = $2", [familyId, row.user_id]);
    saved = fav.length > 0;
  }
  return {
    id: row.user_id,
    name: row.display_name,
    categories: row.categories || [],
    experienceYears: row.experience_years,
    certifications: row.certifications,
    languages: row.languages || [],
    rateMin: row.rate_min,
    rateMax: row.rate_max,
    availability: row.availability || [],
    city: row.city,
    province: row.province,
    serviceArea: row.service_area,
    bio: row.bio,
    photo: row.photo_path,
    employmentTypes: row.employment_types || [],
    liveArrangements: row.live_arrangements || [],
    saved,
  };
}

async function jobCard(row) {
  const counts = await sql("select count(*)::int as n from applications where job_id = $1", [row.id]);
  return {
    id: row.id,
    familyId: row.family_id,
    category: row.category,
    title: row.title,
    city: row.city,
    province: row.province,
    schedule: row.schedule,
    hoursPerWeek: row.hours_per_week,
    employmentType: row.employment_type,
    liveArrangement: row.live_arrangement,
    payMin: row.pay_min,
    payMax: row.pay_max,
    languages: row.languages || [],
    requirements: row.requirements,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    applicants: counts[0]?.n || 0,
    familyName: row.family_name || "",
  };
}

async function ensureConversation(familyId, workerId) {
  const existing = await sql("select id from conversations where family_id = $1 and worker_id = $2", [familyId, workerId]);
  if (existing[0]) return existing[0].id;
  const id = newId();
  await sql("insert into conversations (id, family_id, worker_id) values ($1, $2, $3)", [id, familyId, workerId]);
  return id;
}

export async function GET(request, context) {
  await ensureReady();
  const params = await context.params;
  const path = pathOf(params);
  const url = new URL(request.url);
  const user = await currentUser(request);

  if (path === "me") {
    if (!user) return json({ user: null });
    return json({ user: { ...user, profile: await profileFor(user) } });
  }

  if (path === "stats") {
    const workers = await sql("select count(*)::int as n from worker_profiles w join users u on u.id = w.user_id where u.status = 'active' and w.hidden = false");
    const jobs = await sql("select count(*)::int as n from jobs where status = 'open'");
    return json({ workers: workers[0].n, jobs: jobs[0].n });
  }

  if (path === "workers") {
    const category = cleanText(url.searchParams.get("category"), 40);
    const city = cleanText(url.searchParams.get("city"), 80);
    const province = cleanText(url.searchParams.get("province"), 40);
    const language = cleanText(url.searchParams.get("language"), 20);
    const availability = cleanText(url.searchParams.get("availability"), 40);
    const maxRate = asInt(url.searchParams.get("maxRate"), 0);
    const minExp = asInt(url.searchParams.get("minExp"), 0);
    const q = cleanText(url.searchParams.get("q"), 80).toLowerCase();
    const rows = await sql(
      `select w.* from worker_profiles w
       join users u on u.id = w.user_id
       where u.status = 'active' and w.hidden = false
       order by w.display_name`,
    );
    const familyId = user?.role === "family" ? user.id : null;
    const filtered = [];
    for (const row of rows) {
      if (category && !(row.categories || []).includes(category)) continue;
      if (city && !`${row.city} ${row.service_area}`.toLowerCase().includes(city.toLowerCase())) continue;
      if (province && row.province !== province) continue;
      if (language && !(row.languages || []).includes(language)) continue;
      if (availability && !(row.availability || []).includes(availability)) continue;
      if (maxRate && row.rate_min > maxRate) continue;
      if (minExp && row.experience_years < minExp) continue;
      if (q && !`${row.display_name} ${row.bio} ${row.city} ${row.certifications}`.toLowerCase().includes(q)) continue;
      filtered.push(await workerCard(row, familyId));
    }
    return json({ workers: filtered });
  }

  if (path.startsWith("workers/")) {
    const id = path.slice("workers/".length);
    const rows = await sql(
      `select w.* from worker_profiles w join users u on u.id = w.user_id
       where w.user_id = $1 and u.status = 'active' and w.hidden = false`,
      [id],
    );
    if (!rows[0]) return json({ error: "not_found" }, 404);
    return json({ worker: await workerCard(rows[0], user?.role === "family" ? user.id : null) });
  }

  if (path === "jobs") {
    const category = cleanText(url.searchParams.get("category"), 40);
    const city = cleanText(url.searchParams.get("city"), 80);
    const province = cleanText(url.searchParams.get("province"), 40);
    const language = cleanText(url.searchParams.get("language"), 20);
    const minPay = asInt(url.searchParams.get("minPay"), 0);
    const q = cleanText(url.searchParams.get("q"), 80).toLowerCase();
    const mine = url.searchParams.get("mine") === "1";
    let rows;
    if (mine) {
      if (!user || user.role !== "family") return json({ error: "login_required" }, 401);
      rows = await sql(
        `select j.*, f.display_name as family_name from jobs j
         join family_profiles f on f.user_id = j.family_id
         where j.family_id = $1 order by j.created_at desc`,
        [user.id],
      );
    } else {
      rows = await sql(
        `select j.*, f.display_name as family_name from jobs j
         join family_profiles f on f.user_id = j.family_id
         join users u on u.id = j.family_id
         where j.status = 'open' and u.status = 'active'
         order by j.created_at desc`,
      );
    }
    const jobs = [];
    for (const row of rows) {
      if (!mine) {
        if (category && row.category !== category) continue;
        if (city && !row.city.toLowerCase().includes(city.toLowerCase())) continue;
        if (province && row.province !== province) continue;
        if (language && !(row.languages || []).includes(language)) continue;
        if (minPay && row.pay_max < minPay) continue;
        if (q && !`${row.title} ${row.description} ${row.city} ${row.requirements}`.toLowerCase().includes(q)) continue;
      }
      jobs.push(await jobCard(row));
    }
    return json({ jobs });
  }

  if (path.startsWith("jobs/") && path.split("/").length === 2) {
    const id = path.split("/")[1];
    const rows = await sql(
      `select j.*, f.display_name as family_name from jobs j
       join family_profiles f on f.user_id = j.family_id
       where j.id = $1`,
      [id],
    );
    const row = rows[0];
    if (!row) return json({ error: "not_found" }, 404);
    const owner = user && user.id === row.family_id;
    if (row.status !== "open" && !owner && !(await isAdmin(request))) return json({ error: "not_found" }, 404);
    const job = await jobCard(row);
    let application = null;
    if (user?.role === "worker") {
      const apps = await sql("select id, status, cover_note from applications where job_id = $1 and worker_id = $2", [id, user.id]);
      application = apps[0] || null;
    }
    return json({ job, application });
  }

  if (path === "favorites") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const rows = await sql(
      `select w.* from favorites f
       join worker_profiles w on w.user_id = f.worker_id
       join users u on u.id = w.user_id
       where f.family_id = $1 and u.status = 'active' and w.hidden = false
       order by f.created_at desc`,
      [gate.user.id],
    );
    const workers = [];
    for (const row of rows) workers.push(await workerCard(row, gate.user.id));
    return json({ workers });
  }

  if (path === "applications") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    if (gate.user.role === "worker") {
      const rows = await sql(
        `select a.*, j.title, j.city, j.province, j.category, j.status as job_status
         from applications a join jobs j on j.id = a.job_id
         where a.worker_id = $1 order by a.created_at desc`,
        [gate.user.id],
      );
      return json({ applications: rows });
    }
    const rows = await sql(
      `select a.*, j.title, w.display_name as worker_name, w.photo_path as worker_photo
       from applications a
       join jobs j on j.id = a.job_id
       join worker_profiles w on w.user_id = a.worker_id
       where j.family_id = $1 order by a.created_at desc`,
      [gate.user.id],
    );
    return json({ applications: rows });
  }

  if (path === "invitations") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const rows = gate.user.role === "family"
      ? await sql(
        `select i.*, w.display_name as worker_name, j.title as job_title
         from invitations i
         join worker_profiles w on w.user_id = i.worker_id
         left join jobs j on j.id = i.job_id
         where i.family_id = $1 order by i.created_at desc`,
        [gate.user.id],
      )
      : await sql(
        `select i.*, f.display_name as family_name, j.title as job_title
         from invitations i
         join family_profiles f on f.user_id = i.family_id
         left join jobs j on j.id = i.job_id
         where i.worker_id = $1 order by i.created_at desc`,
        [gate.user.id],
      );
    return json({ invitations: rows });
  }

  if (path === "conversations") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const rows = gate.user.role === "family"
      ? await sql(
        `select c.id, c.worker_id as other_id, w.display_name as other_name, w.photo_path as other_photo,
                (select body from messages m where m.conversation_id = c.id order by created_at desc limit 1) as last_body
         from conversations c join worker_profiles w on w.user_id = c.worker_id
         where c.family_id = $1 order by c.created_at desc`,
        [gate.user.id],
      )
      : await sql(
        `select c.id, c.family_id as other_id, f.display_name as other_name, '' as other_photo,
                (select body from messages m where m.conversation_id = c.id order by created_at desc limit 1) as last_body
         from conversations c join family_profiles f on f.user_id = c.family_id
         where c.worker_id = $1 order by c.created_at desc`,
        [gate.user.id],
      );
    return json({ conversations: rows });
  }

  if (path.startsWith("conversations/")) {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const id = path.slice("conversations/".length);
    const conv = await sql("select * from conversations where id = $1", [id]);
    if (!conv[0] || (conv[0].family_id !== gate.user.id && conv[0].worker_id !== gate.user.id)) {
      return json({ error: "not_found" }, 404);
    }
    const messages = await sql(
      "select id, sender_id, body, created_at from messages where conversation_id = $1 order by created_at",
      [id],
    );
    return json({ conversation: conv[0], messages });
  }

  if (path.startsWith("photos/")) {
    const id = path.slice("photos/".length);
    const rows = await sql("select mime, bytes, owner_id from photos where id = $1", [id]);
    if (!rows[0]) return json({ error: "not_found" }, 404);
    const photoPath = `/api/photos/${id}`;
    const published = await sql(
      `select 1
       from worker_profiles w
       join users u on u.id = w.user_id
       where w.photo_path = $1 and w.hidden = false and u.status = 'active'`,
      [photoPath],
    );
    const owner = user && user.id === rows[0].owner_id;
    const admin = await isAdmin(request);
    if (!published[0] && !owner && !admin) return json({ error: "not_found" }, 404);
    return new Response(rows[0].bytes, {
      headers: { "content-type": rows[0].mime, "cache-control": "private, max-age=3600" },
    });
  }

  if (path === "admin/overview") {
    if (!(await isAdmin(request))) return json({ error: "admin_required" }, 401);
    const users = await sql(
      `select u.id, u.email, u.role, u.status, u.created_at,
              coalesce(f.display_name, w.display_name) as display_name
       from users u
       left join family_profiles f on f.user_id = u.id
       left join worker_profiles w on w.user_id = u.id
       order by u.created_at desc`,
    );
    const jobs = await sql(
      `select j.id, j.title, j.category, j.city, j.province, j.status, j.created_at, f.display_name as family_name
       from jobs j join family_profiles f on f.user_id = j.family_id
       order by j.created_at desc`,
    );
    const workers = await sql(
      `select w.user_id, w.display_name, w.city, w.province, w.hidden, u.status
       from worker_profiles w join users u on u.id = w.user_id
       order by w.display_name`,
    );
    return json({ users, jobs, workers });
  }

  return json({ error: "not_found" }, 404);
}

export async function POST(request, context) {
  const blocked = mutationGuard(request);
  if (blocked) return blocked;
  await ensureReady();
  const params = await context.params;
  const path = pathOf(params);
  const user = await currentUser(request);

  if (path === "auth/signup") {
    const body = await readJson(request);
    const email = cleanText(body?.email, 120).toLowerCase();
    const password = String(body?.password || "");
    const role = body?.role === "worker" ? "worker" : body?.role === "family" ? "family" : "";
    const displayName = cleanText(body?.displayName, 80);
    if (!role || !EMAIL_RE.test(email) || password.length < 8 || !displayName) {
      return json({ error: "invalid_signup" }, 400);
    }
    if (!(await allowAuthAttempt(request, "signup", email, 8, 15))) {
      return json({ error: "too_many_attempts" }, 429);
    }
    if (body?.consent !== true) return json({ error: "consent_required" }, 400);
    const existing = await sql("select id from users where email = $1", [email]);
    if (existing[0]) return json({ error: "email_taken" }, 409);
    const created = await createUser({ email, password, role, displayName });
    const cookie = await createSession(created.id);
    return json({ user: { ...created, profile: await profileFor(created) } }, 200, { "set-cookie": cookie });
  }

  if (path === "auth/login") {
    const body = await readJson(request);
    const email = cleanText(body?.email, 120).toLowerCase();
    const password = String(body?.password || "");
    if (!(await allowAuthAttempt(request, "login", email, 10, 15))) {
      return json({ error: "too_many_attempts" }, 429);
    }
    const account = await loginWithPassword(email, password);
    if (!account) return json({ error: "invalid_login" }, 401);
    const cookie = await createSession(account.id);
    return json({ user: { id: account.id, email: account.email, role: account.role, status: account.status, profile: await profileFor(account) } }, 200, { "set-cookie": cookie });
  }

  if (path === "auth/logout") {
    const cookie = await destroySession(request);
    return json({ ok: true }, 200, { "set-cookie": cookie });
  }

  if (path === "auth/reset/request") {
    const body = await readJson(request);
    const email = cleanText(body?.email, 120).toLowerCase();
    if (!(await allowAuthAttempt(request, "reset", email, 5, 15))) {
      return json({ error: "too_many_attempts" }, 429);
    }
    const rows = await sql("select id from users where email = $1 and status = 'active'", [email]);
    if (!rows[0]) {
      return json({
        ok: true,
        emailReady: false,
        message: "If that account exists, a reset code is ready. Email delivery needs an email provider later.",
      });
    }
    const code = randomToken(16).toUpperCase();
    await sql(
      "insert into password_resets (id, user_id, code_hash, expires_at) values ($1, $2, $3, now() + interval '30 minutes')",
      [newId(), rows[0].id, sha256(code)],
    );
    return json({
      ok: true,
      emailReady: false,
      resetCode: code,
      message: "No email provider is connected yet, so the reset code is shown here. It expires in 30 minutes.",
    });
  }

  if (path === "auth/reset/confirm") {
    const body = await readJson(request);
    const email = cleanText(body?.email, 120).toLowerCase();
    const code = cleanText(body?.code, 80).toUpperCase();
    const password = String(body?.password || "");
    if (!(await allowAuthAttempt(request, "reset-confirm", email, 8, 15))) {
      return json({ error: "too_many_attempts" }, 429);
    }
    if (password.length < 8) return json({ error: "invalid_password" }, 400);
    const users = await sql("select id from users where email = $1", [email]);
    if (!users[0]) return json({ error: "invalid_reset" }, 400);
    const resets = await sql(
      `select id from password_resets
       where user_id = $1 and code_hash = $2 and used_at is null and expires_at > now()
       order by created_at desc limit 1`,
      [users[0].id, sha256(code)],
    );
    if (!resets[0]) return json({ error: "invalid_reset" }, 400);
    await sql("update users set password_hash = $1 where id = $2", [await hashPassword(password), users[0].id]);
    await sql("update password_resets set used_at = now() where id = $1", [resets[0].id]);
    await sql("delete from sessions where user_id = $1", [users[0].id]);
    return json({ ok: true });
  }

  if (path === "jobs") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const category = cleanText(body?.category, 40);
    const title = cleanText(body?.title, 120);
    const city = cleanText(body?.city, 80);
    const province = cleanText(body?.province, 40);
    if (!CATEGORIES.has(category) || !title || !city || !province) return json({ error: "invalid_job" }, 400);
    const id = newId();
    await sql(
      `insert into jobs
        (id, family_id, category, title, city, province, schedule, hours_per_week, employment_type, live_arrangement, pay_min, pay_max, languages, requirements, description, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'open')`,
      [
        id,
        gate.user.id,
        category,
        title,
        city,
        province,
        cleanText(body?.schedule, 120),
        asInt(body?.hoursPerWeek, 0),
        cleanText(body?.employmentType, 20) || "either",
        cleanText(body?.liveArrangement, 20) || "either",
        asInt(body?.payMin, 0),
        asInt(body?.payMax, 0),
        asArray(body?.languages),
        cleanMultiline(body?.requirements, 1000),
        cleanMultiline(body?.description, 4000),
      ],
    );
    const rows = await sql("select j.*, f.display_name as family_name from jobs j join family_profiles f on f.user_id = j.family_id where j.id = $1", [id]);
    return json({ job: await jobCard(rows[0]) });
  }

  if (path.startsWith("jobs/") && path.endsWith("/apply")) {
    const gate = await requireUser(request, "worker");
    if (gate.error) return gate.error;
    const id = path.split("/")[1];
    const jobs = await sql("select id, status from jobs where id = $1", [id]);
    if (!jobs[0] || jobs[0].status !== "open") return json({ error: "not_found" }, 404);
    const body = await readJson(request);
    try {
      await sql(
        "insert into applications (id, job_id, worker_id, cover_note, status) values ($1, $2, $3, $4, 'submitted')",
        [newId(), id, gate.user.id, cleanMultiline(body?.coverNote, 1000)],
      );
    } catch {
      return json({ error: "already_applied" }, 409);
    }
    return json({ ok: true });
  }

  if (path === "favorites") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const workerId = cleanText(body?.workerId, 80);
    await sql("insert into favorites (family_id, worker_id) values ($1, $2) on conflict do nothing", [gate.user.id, workerId]);
    return json({ ok: true });
  }

  if (path === "invitations") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const workerId = cleanText(body?.workerId, 80);
    const workers = await sql("select user_id from worker_profiles where user_id = $1 and hidden = false", [workerId]);
    if (!workers[0]) return json({ error: "not_found" }, 404);
    const id = newId();
    const message = cleanMultiline(body?.message, 1000);
    await sql(
      "insert into invitations (id, family_id, worker_id, job_id, message, status) values ($1, $2, $3, $4, $5, 'pending')",
      [id, gate.user.id, workerId, body?.jobId || null, message],
    );
    const conversationId = await ensureConversation(gate.user.id, workerId);
    if (message) {
      await sql("insert into messages (id, conversation_id, sender_id, body) values ($1, $2, $3, $4)", [
        newId(),
        conversationId,
        gate.user.id,
        message,
      ]);
    }
    return json({ ok: true, conversationId });
  }

  if (path.startsWith("conversations/") && path.endsWith("/messages")) {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const id = path.split("/")[1];
    const conv = await sql("select * from conversations where id = $1", [id]);
    if (!conv[0] || (conv[0].family_id !== gate.user.id && conv[0].worker_id !== gate.user.id)) {
      return json({ error: "not_found" }, 404);
    }
    const body = await readJson(request);
    const text = cleanMultiline(body?.body, 2000);
    if (!text) return json({ error: "empty_message" }, 400);
    const messageId = newId();
    await sql("insert into messages (id, conversation_id, sender_id, body) values ($1, $2, $3, $4)", [
      messageId,
      id,
      gate.user.id,
      text,
    ]);
    return json({ ok: true, id: messageId });
  }

  if (path === "conversations") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const otherId = cleanText(body?.otherId, 80);
    let familyId;
    let workerId;
    if (gate.user.role === "family") {
      familyId = gate.user.id;
      workerId = otherId;
    } else {
      workerId = gate.user.id;
      familyId = otherId;
    }
    const conversationId = await ensureConversation(familyId, workerId);
    return json({ conversationId });
  }

  if (path === "photos") {
    const gate = await requireUser(request, "worker");
    if (gate.error) return gate.error;
    const form = await request.formData();
    const file = form.get("photo");
    if (!file || typeof file === "string") return json({ error: "missing_photo" }, 400);
    const mime = file.type;
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) return json({ error: "invalid_photo" }, 400);
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length < 20 || bytes.length > 400_000) return json({ error: "invalid_photo" }, 400);
    const id = newId();
    await sql("insert into photos (id, owner_id, mime, bytes) values ($1, $2, $3, $4)", [id, gate.user.id, mime, bytes]);
    const photoPath = `/api/photos/${id}`;
    await sql("update worker_profiles set photo_path = $1, updated_at = now() where user_id = $2", [photoPath, gate.user.id]);
    return json({ photo: photoPath });
  }

  if (path === "admin/login") {
    const body = await readJson(request);
    if (!(await allowAuthAttempt(request, "admin", "admin", 8, 15))) {
      return json({ error: "too_many_attempts" }, 429);
    }
    const cookie = await adminLogin(String(body?.password || ""));
    if (!cookie) return json({ error: "invalid_admin" }, 401);
    return json({ ok: true }, 200, { "set-cookie": cookie });
  }

  if (path === "admin/logout") {
    const cookie = await adminLogout(request);
    return json({ ok: true }, 200, { "set-cookie": cookie });
  }

  return json({ error: "not_found" }, 404);
}

export async function PUT(request, context) {
  return PATCH(request, context);
}

export async function PATCH(request, context) {
  const blocked = mutationGuard(request);
  if (blocked) return blocked;
  await ensureReady();
  const params = await context.params;
  const path = pathOf(params);
  const user = await currentUser(request);
  const body = await readJson(request);

  if (path === "profile") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    if (gate.user.role === "family") {
      await sql(
        `update family_profiles set display_name = $1, city = $2, province = $3, about = $4, updated_at = now()
         where user_id = $5`,
        [
          cleanText(body?.displayName, 80),
          cleanText(body?.city, 80),
          cleanText(body?.province, 40),
          cleanMultiline(body?.about, 2000),
          gate.user.id,
        ],
      );
    } else {
      const categories = asArray(body?.categories).filter((item) => CATEGORIES.has(item));
      await sql(
        `update worker_profiles set
           display_name = $1, categories = $2, experience_years = $3, certifications = $4, languages = $5,
           rate_min = $6, rate_max = $7, availability = $8, city = $9, province = $10, service_area = $11,
           bio = $12, employment_types = $13, live_arrangements = $14, updated_at = now()
         where user_id = $15`,
        [
          cleanText(body?.displayName, 80),
          categories,
          asInt(body?.experienceYears, 0),
          cleanText(body?.certifications, 240),
          asArray(body?.languages),
          asInt(body?.rateMin, 0),
          asInt(body?.rateMax, 0),
          asArray(body?.availability),
          cleanText(body?.city, 80),
          cleanText(body?.province, 40),
          cleanText(body?.serviceArea, 160),
          cleanMultiline(body?.bio, 2000),
          asArray(body?.employmentTypes),
          asArray(body?.liveArrangements),
          gate.user.id,
        ],
      );
    }
    return json({ profile: await profileFor(gate.user) });
  }

  if (path.startsWith("jobs/") && path.split("/").length === 2) {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const id = path.split("/")[1];
    const status = cleanText(body?.status, 20);
    if (!["open", "closed"].includes(status)) return json({ error: "invalid_status" }, 400);
    const updated = await sql("update jobs set status = $1 where id = $2 and family_id = $3 returning id", [status, id, gate.user.id]);
    if (!updated[0]) return json({ error: "not_found" }, 404);
    return json({ ok: true });
  }

  if (path.startsWith("applications/")) {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const id = path.slice("applications/".length);
    const status = cleanText(body?.status, 20);
    const apps = await sql(
      `select a.*, j.family_id from applications a join jobs j on j.id = a.job_id where a.id = $1`,
      [id],
    );
    if (!apps[0]) return json({ error: "not_found" }, 404);
    if (gate.user.role === "family") {
      if (apps[0].family_id !== gate.user.id) return json({ error: "not_found" }, 404);
      if (!["reviewed", "accepted", "declined"].includes(status)) return json({ error: "invalid_status" }, 400);
    } else {
      if (apps[0].worker_id !== gate.user.id) return json({ error: "not_found" }, 404);
      if (status !== "withdrawn") return json({ error: "invalid_status" }, 400);
    }
    await sql("update applications set status = $1 where id = $2", [status, id]);
    return json({ ok: true });
  }

  if (path.startsWith("invitations/")) {
    const gate = await requireUser(request, "worker");
    if (gate.error) return gate.error;
    const id = path.slice("invitations/".length);
    const status = cleanText(body?.status, 20);
    if (!["accepted", "declined"].includes(status)) return json({ error: "invalid_status" }, 400);
    const rows = await sql("update invitations set status = $1 where id = $2 and worker_id = $3 returning family_id, worker_id", [
      status,
      id,
      gate.user.id,
    ]);
    if (!rows[0]) return json({ error: "not_found" }, 404);
    if (status === "accepted") await ensureConversation(rows[0].family_id, rows[0].worker_id);
    return json({ ok: true });
  }

  if (path === "admin/users") {
    if (!(await isAdmin(request))) return json({ error: "admin_required" }, 401);
    const id = cleanText(body?.id, 80);
    const status = cleanText(body?.status, 20);
    if (!["active", "suspended"].includes(status)) return json({ error: "invalid_status" }, 400);
    await sql("update users set status = $1 where id = $2", [status, id]);
    if (status === "suspended") await sql("delete from sessions where user_id = $1", [id]);
    return json({ ok: true });
  }

  if (path === "admin/jobs") {
    if (!(await isAdmin(request))) return json({ error: "admin_required" }, 401);
    const id = cleanText(body?.id, 80);
    const status = cleanText(body?.status, 20);
    if (!["open", "closed", "hidden"].includes(status)) return json({ error: "invalid_status" }, 400);
    await sql("update jobs set status = $1 where id = $2", [status, id]);
    return json({ ok: true });
  }

  if (path === "admin/workers") {
    if (!(await isAdmin(request))) return json({ error: "admin_required" }, 401);
    const id = cleanText(body?.id, 80);
    await sql("update worker_profiles set hidden = $1 where user_id = $2", [Boolean(body?.hidden), id]);
    return json({ ok: true });
  }

  return json({ error: "not_found" }, 404);
}

export async function DELETE(request, context) {
  const blocked = mutationGuard(request);
  if (blocked) return blocked;
  await ensureReady();
  const params = await context.params;
  const path = pathOf(params);

  if (path === "favorites") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const url = new URL(request.url);
    const workerId = cleanText(url.searchParams.get("workerId"), 80);
    await sql("delete from favorites where family_id = $1 and worker_id = $2", [gate.user.id, workerId]);
    return json({ ok: true });
  }

  if (path === "account") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    await sql("delete from users where id = $1", [gate.user.id]);
    const cookie = await destroySession(request);
    return json({ ok: true }, 200, { "set-cookie": cookie });
  }

  return json({ error: "not_found" }, 404);
}
