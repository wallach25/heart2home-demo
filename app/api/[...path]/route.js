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
import { CERTS, CLEANING, DAYS, JOB_TYPES, REPORT_REASONS, SKILLS, SUBJECTS, GRADES, TIMES } from "../../../lib/catalog.js";
import { workerComplete, workerProgress } from "../../../lib/completeness.js";
import { newId } from "../../../lib/crypto.js";
import { approxKm, distanceKm, fsaOf, lookupFsa } from "../../../lib/geo.js";
import {
  asArray,
  asInt,
  cleanMultiline,
  cleanText,
  json,
  mutationGuard,
  readJson,
} from "../../../lib/http.js";
import { languagesMatch, normalizeLanguages } from "../../../lib/languages.js";
import { scoreMatch } from "../../../lib/match.js";
import { ensureReady } from "../../../lib/ready.js";
import { allowAuthAttempt } from "../../../lib/rate-limit.js";

const CATEGORIES = new Set(["caregiver", "childcare", "housekeeper", "tutor"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SKILL_SET = new Set(Object.values(SKILLS).flat());
const CERT_SET = new Set(CERTS);
const DAY_SET = new Set(DAYS);
const TIME_SET = new Set(TIMES);

function pathOf(params) {
  return (params.path || []).join("/");
}

function pick(list, allowed) {
  return asArray(list).filter((item) => allowed.has(item));
}

function flag(value) {
  return value === true || value === "true" || value === "1" || value === 1;
}

async function blockedIds(userId) {
  if (!userId) return new Set();
  const rows = await sql(
    `select blocked_id as id from blocks where blocker_id = $1
     union
     select blocker_id as id from blocks where blocked_id = $1`,
    [userId],
  );
  return new Set(rows.map((row) => row.id));
}

async function isBlocked(a, b) {
  if (!a || !b) return false;
  const rows = await sql(
    `select 1 from blocks
     where (blocker_id = $1 and blocked_id = $2) or (blocker_id = $2 and blocked_id = $1)`,
    [a, b],
  );
  return rows.length > 0;
}

function workerCard(row, extras = {}) {
  return {
    id: row.user_id,
    name: row.display_name,
    categories: row.categories || [],
    experienceYears: row.experience_years,
    certifications: row.certifications,
    certTags: row.cert_tags || [],
    languages: row.languages || [],
    rateMin: row.rate_min,
    rateMax: row.rate_max,
    availability: row.availability || [],
    city: row.city,
    province: row.province,
    serviceArea: row.service_area,
    postalFsa: row.postal_fsa || "",
    bio: row.bio,
    photo: row.photo_path,
    employmentTypes: row.employment_types || [],
    liveArrangements: row.live_arrangements || [],
    skills: row.skills || [],
    days: row.days || [],
    petsOk: Boolean(row.pets_ok),
    nonSmoker: Boolean(row.non_smoker),
    hasLicence: Boolean(row.has_licence),
    hasCar: Boolean(row.has_car),
    specialNeeds: Boolean(row.special_needs),
    dementia: Boolean(row.dementia),
    tutorSubjects: row.tutor_subjects || [],
    tutorGrades: row.tutor_grades || [],
    cleaningTypes: row.cleaning_types || [],
    saved: Boolean(extras.saved),
    distanceKm: extras.distanceKm ?? null,
    matchPercent: extras.matchPercent ?? null,
    matchReasons: extras.matchReasons || [],
  };
}

async function jobCard(row, extras = {}) {
  const counts = await sql("select count(*)::int as n from applications where job_id = $1", [row.id]);
  return {
    id: row.id,
    familyId: row.family_id,
    category: row.category,
    title: row.title,
    city: row.city,
    province: row.province,
    postalFsa: row.postal_fsa || "",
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
    skills: row.skills || [],
    certTags: row.cert_tags || [],
    days: row.days || [],
    times: row.times || [],
    startDate: row.start_date,
    urgent: Boolean(row.urgent),
    petsOk: Boolean(row.pets_ok),
    nonSmoker: Boolean(row.non_smoker),
    needsLicence: Boolean(row.needs_licence),
    needsCar: Boolean(row.needs_car),
    specialNeeds: Boolean(row.special_needs),
    dementia: Boolean(row.dementia),
    tutorSubject: row.tutor_subject || "",
    tutorGrade: row.tutor_grade || "",
    cleaningType: row.cleaning_type || "",
    distanceKm: extras.distanceKm ?? null,
    matchPercent: extras.matchPercent ?? null,
    matchReasons: extras.matchReasons || [],
  };
}

async function ensureConversation(familyId, workerId) {
  const existing = await sql("select id from conversations where family_id = $1 and worker_id = $2", [familyId, workerId]);
  if (existing[0]) return existing[0].id;
  const id = newId();
  await sql("insert into conversations (id, family_id, worker_id) values ($1, $2, $3)", [id, familyId, workerId]);
  return id;
}

function jobFields(body) {
  const category = cleanText(body?.category, 40);
  return {
    category,
    title: cleanText(body?.title, 120),
    city: cleanText(body?.city, 80),
    province: cleanText(body?.province, 40),
    postalFsa: fsaOf(body?.postalCode || body?.postalFsa),
    schedule: cleanText(body?.schedule, 120),
    hoursPerWeek: asInt(body?.hoursPerWeek, 0),
    employmentType: JOB_TYPES.includes(body?.employmentType) || body?.employmentType === "either" ? body.employmentType : "part-time",
    liveArrangement: cleanText(body?.liveArrangement, 20) || "either",
    payMin: asInt(body?.payMin, 0),
    payMax: asInt(body?.payMax, 0),
    languages: normalizeLanguages(asArray(body?.languages)),
    requirements: cleanMultiline(body?.requirements, 1000),
    description: cleanMultiline(body?.description, 4000),
    skills: pick(body?.skills, SKILL_SET),
    certTags: pick(body?.certTags, CERT_SET),
    days: pick(body?.days, DAY_SET),
    times: pick(body?.times, TIME_SET),
    startDate: cleanText(body?.startDate, 20) || null,
    urgent: flag(body?.urgent) || body?.employmentType === "urgent",
    petsOk: flag(body?.petsOk),
    nonSmoker: flag(body?.nonSmoker),
    needsLicence: flag(body?.needsLicence),
    needsCar: flag(body?.needsCar),
    specialNeeds: flag(body?.specialNeeds),
    dementia: flag(body?.dementia),
    tutorSubject: SUBJECTS.includes(body?.tutorSubject) ? body.tutorSubject : "",
    tutorGrade: GRADES.includes(body?.tutorGrade) ? body.tutorGrade : "",
    cleaningType: CLEANING.includes(body?.cleaningType) ? body.cleaningType : "",
  };
}

export async function GET(request, context) {
  await ensureReady();
  const params = await context.params;
  const path = pathOf(params);
  const url = new URL(request.url);
  const user = await currentUser(request);
  const hiddenPeople = await blockedIds(user?.id);

  if (path === "me") {
    if (!user) return json({ user: null });
    const profile = await profileFor(user);
    return json({
      user: {
        ...user,
        profile,
        progress: user.role === "worker" ? workerProgress(profile) : null,
      },
    });
  }

  if (path === "stats") {
    const workers = await sql(
      `select w.categories, w.city, w.service_area, w.postal_fsa, w.rate_min
       from worker_profiles w join users u on u.id = w.user_id
       where u.status = 'active' and w.hidden = false`,
    );
    const jobs = await sql("select count(*)::int as n from jobs where status = 'open'");
    return json({ workers: workers.filter(workerComplete).length, jobs: jobs[0].n });
  }

  if (path === "postal") {
    const found = lookupFsa(url.searchParams.get("code"));
    if (!found) return json({ error: "invalid_postal" }, 400);
    return json({ fsa: found.fsa, place: found.place });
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
    const postal = fsaOf(url.searchParams.get("postal"));
    const radius = asInt(url.searchParams.get("radius"), 0);
    const live = cleanText(url.searchParams.get("live"), 20);
    const jobType = cleanText(url.searchParams.get("jobType"), 20);
    const day = cleanText(url.searchParams.get("day"), 8);
    const time = cleanText(url.searchParams.get("time"), 20);
    const cert = cleanText(url.searchParams.get("cert"), 20);
    const skill = cleanText(url.searchParams.get("skill"), 40);
    const subject = cleanText(url.searchParams.get("subject"), 40);
    const grade = cleanText(url.searchParams.get("grade"), 40);
    const cleaning = cleanText(url.searchParams.get("cleaning"), 40);
    const sort = cleanText(url.searchParams.get("sort"), 20) || "newest";
    const rows = await sql(
      `select w.* from worker_profiles w
       join users u on u.id = w.user_id
       where u.status = 'active' and w.hidden = false
       order by w.display_name`,
    );
    const familyId = user?.role === "family" ? user.id : null;
    const filtered = [];
    for (const row of rows) {
      if (!workerComplete(row)) continue;
      if (hiddenPeople.has(row.user_id)) continue;
      if (category && !(row.categories || []).includes(category)) continue;
      if (city && !`${row.city} ${row.service_area}`.toLowerCase().includes(city.toLowerCase())) continue;
      if (province && row.province !== province) continue;
      if (language && !languagesMatch(row.languages, language)) continue;
      if (availability && !(row.availability || []).includes(availability)) continue;
      if (maxRate && row.rate_min > maxRate) continue;
      if (minExp && row.experience_years < minExp) continue;
      if (live && !(row.live_arrangements || []).includes(live)) continue;
      if (jobType && jobType !== "urgent" && !(row.employment_types || []).includes(jobType) && !(row.employment_types || []).includes("either")) continue;
      if (day && !(row.days || []).includes(day)) continue;
      if (time && !(row.availability || []).includes(time)) continue;
      if (cert && !(row.cert_tags || []).includes(cert)) continue;
      if (skill && !(row.skills || []).includes(skill)) continue;
      if (flag(url.searchParams.get("petsOk")) && !row.pets_ok) continue;
      if (flag(url.searchParams.get("nonSmoker")) && !row.non_smoker) continue;
      if (flag(url.searchParams.get("licence")) && !row.has_licence) continue;
      if (flag(url.searchParams.get("car")) && !row.has_car) continue;
      if (flag(url.searchParams.get("specialNeeds")) && !row.special_needs) continue;
      if (flag(url.searchParams.get("dementia")) && !row.dementia) continue;
      if (subject && !(row.tutor_subjects || []).includes(subject)) continue;
      if (grade && !(row.tutor_grades || []).includes(grade)) continue;
      if (cleaning && !(row.cleaning_types || []).includes(cleaning) && !(row.skills || []).includes(cleaning)) continue;
      if (q && !`${row.display_name} ${row.bio} ${row.city} ${row.certifications}`.toLowerCase().includes(q)) continue;
      const km = postal ? distanceKm(postal, row.postal_fsa) : null;
      if (postal && radius && (km == null || km > radius)) continue;
      let saved = false;
      if (familyId) {
        const fav = await sql("select 1 from favorites where family_id = $1 and worker_id = $2", [familyId, row.user_id]);
        saved = fav.length > 0;
      }
      const fakeJob = {
        category: category || (row.categories || [])[0],
        city,
        languages: language ? [language] : [],
        times: time ? [time] : [],
        days: day ? [day] : [],
        liveArrangement: live,
        payMin: 0,
        payMax: maxRate || 0,
        skills: skill ? [skill] : [],
        postalFsa: postal,
      };
      const match = scoreMatch(workerCard(row), fakeJob, postal);
      filtered.push(workerCard(row, {
        saved,
        distanceKm: approxKm(km),
        matchPercent: match.percent,
        matchReasons: match.reasons,
      }));
    }
    filtered.sort((a, b) => {
      if (sort === "distance") return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      if (sort === "rate") return a.rateMin - b.rateMin;
      if (sort === "match") return (b.matchPercent || 0) - (a.matchPercent || 0);
      return a.name.localeCompare(b.name);
    });
    return json({ workers: filtered });
  }

  if (path.startsWith("workers/")) {
    const id = path.slice("workers/".length);
    const rows = await sql(
      `select w.* from worker_profiles w join users u on u.id = w.user_id
       where w.user_id = $1 and u.status = 'active'`,
      [id],
    );
    const row = rows[0];
    if (!row) return json({ error: "not_found" }, 404);
    const owner = user && user.id === row.user_id;
    const admin = await isAdmin(request);
    if ((row.hidden || !workerComplete(row)) && !owner && !admin) return json({ error: "not_found" }, 404);
    if (hiddenPeople.has(row.user_id) && !owner && !admin) return json({ error: "not_found" }, 404);
    let saved = false;
    if (user?.role === "family") {
      const fav = await sql("select 1 from favorites where family_id = $1 and worker_id = $2", [user.id, row.user_id]);
      saved = fav.length > 0;
    }
    return json({ worker: workerCard(row, { saved }), progress: owner ? workerProgress(row) : null });
  }

  if (path === "jobs") {
    const category = cleanText(url.searchParams.get("category"), 40);
    const city = cleanText(url.searchParams.get("city"), 80);
    const province = cleanText(url.searchParams.get("province"), 40);
    const language = cleanText(url.searchParams.get("language"), 20);
    const minPay = asInt(url.searchParams.get("minPay"), 0);
    const q = cleanText(url.searchParams.get("q"), 80).toLowerCase();
    const postal = fsaOf(url.searchParams.get("postal"));
    const radius = asInt(url.searchParams.get("radius"), 0);
    const live = cleanText(url.searchParams.get("live"), 20);
    const jobType = cleanText(url.searchParams.get("jobType"), 20);
    const day = cleanText(url.searchParams.get("day"), 8);
    const time = cleanText(url.searchParams.get("time"), 20);
    const cert = cleanText(url.searchParams.get("cert"), 20);
    const skill = cleanText(url.searchParams.get("skill"), 40);
    const subject = cleanText(url.searchParams.get("subject"), 40);
    const grade = cleanText(url.searchParams.get("grade"), 40);
    const cleaning = cleanText(url.searchParams.get("cleaning"), 40);
    const startAfter = cleanText(url.searchParams.get("startAfter"), 20);
    const minExp = asInt(url.searchParams.get("minExp"), 0);
    const sort = cleanText(url.searchParams.get("sort"), 20) || "newest";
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
    const workerProfile = user?.role === "worker" ? await profileFor(user) : null;
    const jobs = [];
    for (const row of rows) {
      if (!mine) {
        if (hiddenPeople.has(row.family_id)) continue;
        if (category && row.category !== category) continue;
        if (city && !row.city.toLowerCase().includes(city.toLowerCase())) continue;
        if (province && row.province !== province) continue;
        if (language && !languagesMatch(row.languages, language)) continue;
        if (minPay && row.pay_max < minPay) continue;
        if (live && row.live_arrangement !== live && row.live_arrangement !== "either") continue;
        if (jobType === "urgent" && !row.urgent && row.employment_type !== "urgent") continue;
        if (jobType && jobType !== "urgent" && row.employment_type !== jobType && row.employment_type !== "either") continue;
        if (day && !(row.days || []).includes(day)) continue;
        if (time && !(row.times || []).includes(time)) continue;
        if (cert && !(row.cert_tags || []).includes(cert)) continue;
        if (skill && !(row.skills || []).includes(skill)) continue;
        if (flag(url.searchParams.get("petsOk")) && !row.pets_ok) continue;
        if (flag(url.searchParams.get("nonSmoker")) && !row.non_smoker) continue;
        if (flag(url.searchParams.get("licence")) && !row.needs_licence) continue;
        if (flag(url.searchParams.get("car")) && !row.needs_car) continue;
        if (flag(url.searchParams.get("specialNeeds")) && !row.special_needs) continue;
        if (flag(url.searchParams.get("dementia")) && !row.dementia) continue;
        if (subject && row.tutor_subject !== subject) continue;
        if (grade && row.tutor_grade !== grade) continue;
        if (cleaning && row.cleaning_type !== cleaning && !(row.skills || []).includes(cleaning)) continue;
        if (startAfter && row.start_date && String(row.start_date).slice(0, 10) < startAfter) continue;
        if (minExp && row.requirements && false) continue;
        if (q && !`${row.title} ${row.description} ${row.city} ${row.requirements}`.toLowerCase().includes(q)) continue;
        const km = postal ? distanceKm(postal, row.postal_fsa) : null;
        if (postal && radius && (km == null || km > radius)) continue;
        const match = workerProfile ? scoreMatch(workerCard({ ...workerProfile, user_id: workerProfile.user_id }), await jobCard(row), postal || workerProfile.postal_fsa) : null;
        jobs.push(await jobCard(row, {
          distanceKm: approxKm(km),
          matchPercent: match?.percent ?? null,
          matchReasons: match?.reasons || [],
        }));
      } else {
        jobs.push(await jobCard(row));
      }
    }
    jobs.sort((a, b) => {
      if (sort === "distance") return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      if (sort === "rate") return b.payMax - a.payMax;
      if (sort === "match") return (b.matchPercent || 0) - (a.matchPercent || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return json({ jobs });
  }

  if (path === "jobs/recommended") {
    const gate = await requireUser(request, "worker");
    if (gate.error) return gate.error;
    const profile = await profileFor(gate.user);
    if (!workerComplete(profile)) return json({ jobs: [], progress: workerProgress(profile) });
    const rows = await sql(
      `select j.*, f.display_name as family_name from jobs j
       join family_profiles f on f.user_id = j.family_id
       join users u on u.id = j.family_id
       where j.status = 'open' and u.status = 'active'`,
    );
    const jobs = [];
    for (const row of rows) {
      if (hiddenPeople.has(row.family_id)) continue;
      if (!(profile.categories || []).includes(row.category)) continue;
      const card = await jobCard(row);
      const match = scoreMatch(workerCard({ ...profile, user_id: profile.user_id }), card, profile.postal_fsa);
      jobs.push({ ...card, matchPercent: match.percent, matchReasons: match.reasons, distanceKm: match.distanceKm });
    }
    jobs.sort((a, b) => b.matchPercent - a.matchPercent);
    return json({ jobs: jobs.slice(0, 8), progress: workerProgress(profile) });
  }

  if (path.startsWith("jobs/") && path.endsWith("/matches")) {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const id = path.split("/")[1];
    const rows = await sql(
      `select j.*, f.display_name as family_name from jobs j
       join family_profiles f on f.user_id = j.family_id
       where j.id = $1 and j.family_id = $2`,
      [id, gate.user.id],
    );
    if (!rows[0]) return json({ error: "not_found" }, 404);
    const job = await jobCard(rows[0]);
    const workers = await sql(
      `select w.* from worker_profiles w join users u on u.id = w.user_id
       where u.status = 'active' and w.hidden = false`,
    );
    const matches = [];
    for (const row of workers) {
      if (!workerComplete(row) || hiddenPeople.has(row.user_id)) continue;
      if (!(row.categories || []).includes(job.category)) continue;
      const card = workerCard(row);
      const match = scoreMatch(card, job, job.postalFsa);
      matches.push({ ...card, matchPercent: match.percent, matchReasons: match.reasons, distanceKm: match.distanceKm, matchedSkills: match.matchedSkills });
    }
    matches.sort((a, b) => b.matchPercent - a.matchPercent);
    return json({ job, workers: matches.slice(0, 12) });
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
    if (hiddenPeople.has(row.family_id) && !owner) return json({ error: "not_found" }, 404);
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
    return json({ workers: rows.filter((row) => workerComplete(row) && !hiddenPeople.has(row.user_id)).map((row) => workerCard(row, { saved: true })) });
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
                (select body from messages m where m.conversation_id = c.id and m.hidden = false order by created_at desc limit 1) as last_body
         from conversations c join worker_profiles w on w.user_id = c.worker_id
         where c.family_id = $1 order by c.created_at desc`,
        [gate.user.id],
      )
      : await sql(
        `select c.id, c.family_id as other_id, f.display_name as other_name, '' as other_photo,
                (select body from messages m where m.conversation_id = c.id and m.hidden = false order by created_at desc limit 1) as last_body
         from conversations c join family_profiles f on f.user_id = c.family_id
         where c.worker_id = $1 order by c.created_at desc`,
        [gate.user.id],
      );
    return json({ conversations: rows.filter((row) => !hiddenPeople.has(row.other_id)) });
  }

  if (path.startsWith("conversations/")) {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const id = path.slice("conversations/".length);
    const conv = await sql("select * from conversations where id = $1", [id]);
    if (!conv[0] || (conv[0].family_id !== gate.user.id && conv[0].worker_id !== gate.user.id)) {
      return json({ error: "not_found" }, 404);
    }
    const otherId = conv[0].family_id === gate.user.id ? conv[0].worker_id : conv[0].family_id;
    if (await isBlocked(gate.user.id, otherId)) return json({ error: "blocked" }, 403);
    const messages = await sql(
      "select id, sender_id, body, created_at from messages where conversation_id = $1 and hidden = false order by created_at",
      [id],
    );
    return json({ conversation: { ...conv[0], other_id: otherId }, messages });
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
    const reports = await sql(
      `select r.*, reporter.email as reporter_email,
              coalesce(wf.display_name, ff.display_name, '') as target_name
       from reports r
       join users reporter on reporter.id = r.reporter_id
       left join worker_profiles wf on wf.user_id = r.target_user_id
       left join family_profiles ff on ff.user_id = r.target_user_id
       order by case when r.status = 'open' then 0 else 1 end, r.created_at desc`,
    );
    return json({ users, jobs, workers, reports });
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
    return json({
      ok: true,
      emailReady: false,
      message: "Password reset will be available once email is connected.",
    });
  }

  if (path === "auth/reset/confirm") {
    const body = await readJson(request);
    const email = cleanText(body?.email, 120).toLowerCase();
    if (!(await allowAuthAttempt(request, "reset-confirm", email, 8, 15))) {
      return json({ error: "too_many_attempts" }, 429);
    }
    return json({
      error: "reset_unavailable",
      message: "Password reset will be available once email is connected.",
    }, 503);
  }

  if (path === "jobs") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const fields = jobFields(await readJson(request));
    if (!CATEGORIES.has(fields.category) || !fields.title || !fields.city || !fields.province) return json({ error: "invalid_job" }, 400);
    const duplicate = await sql(
      `select id from jobs
       where family_id = $1 and category = $2 and lower(title) = lower($3) and lower(city) = lower($4)
         and status = 'open' and created_at > now() - interval '14 days'
       order by created_at limit 1`,
      [gate.user.id, fields.category, fields.title, fields.city],
    );
    if (duplicate[0]) {
      const rows = await sql("select j.*, f.display_name as family_name from jobs j join family_profiles f on f.user_id = j.family_id where j.id = $1", [duplicate[0].id]);
      return json({ job: await jobCard(rows[0]), duplicate: true });
    }
    const id = newId();
    await sql(
      `insert into jobs
        (id, family_id, category, title, city, province, postal_fsa, schedule, hours_per_week, employment_type, live_arrangement, pay_min, pay_max, languages, requirements, description, status, skills, cert_tags, days, times, start_date, urgent, pets_ok, non_smoker, needs_licence, needs_car, special_needs, dementia, tutor_subject, tutor_grade, cleaning_type)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'open',$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31)`,
      [
        id, gate.user.id, fields.category, fields.title, fields.city, fields.province, fields.postalFsa,
        fields.schedule, fields.hoursPerWeek, fields.employmentType, fields.liveArrangement, fields.payMin, fields.payMax,
        fields.languages, fields.requirements, fields.description, fields.skills, fields.certTags, fields.days, fields.times,
        fields.startDate, fields.urgent, fields.petsOk, fields.nonSmoker, fields.needsLicence, fields.needsCar,
        fields.specialNeeds, fields.dementia, fields.tutorSubject, fields.tutorGrade, fields.cleaningType,
      ],
    );
    if (fields.postalFsa) {
      await sql("update family_profiles set postal_fsa = $1, city = case when city = '' then $2 else city end, province = case when province = '' then $3 else province end where user_id = $4", [
        fields.postalFsa, fields.city, fields.province, gate.user.id,
      ]);
    }
    const rows = await sql("select j.*, f.display_name as family_name from jobs j join family_profiles f on f.user_id = j.family_id where j.id = $1", [id]);
    return json({ job: await jobCard(rows[0]) });
  }

  if (path.startsWith("jobs/") && path.endsWith("/apply")) {
    const gate = await requireUser(request, "worker");
    if (gate.error) return gate.error;
    const id = path.split("/")[1];
    const jobs = await sql("select id, status, family_id from jobs where id = $1", [id]);
    if (!jobs[0] || jobs[0].status !== "open") return json({ error: "not_found" }, 404);
    if (await isBlocked(gate.user.id, jobs[0].family_id)) return json({ error: "blocked" }, 403);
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
    if (await isBlocked(gate.user.id, workerId)) return json({ error: "blocked" }, 403);
    await sql("insert into favorites (family_id, worker_id) values ($1, $2) on conflict do nothing", [gate.user.id, workerId]);
    return json({ ok: true });
  }

  if (path === "invitations") {
    const gate = await requireUser(request, "family");
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const workerId = cleanText(body?.workerId, 80);
    if (await isBlocked(gate.user.id, workerId)) return json({ error: "blocked" }, 403);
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
        newId(), conversationId, gate.user.id, message,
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
    const otherId = conv[0].family_id === gate.user.id ? conv[0].worker_id : conv[0].family_id;
    if (await isBlocked(gate.user.id, otherId)) return json({ error: "blocked" }, 403);
    const body = await readJson(request);
    const text = cleanMultiline(body?.body, 2000);
    if (!text) return json({ error: "empty_message" }, 400);
    const messageId = newId();
    await sql("insert into messages (id, conversation_id, sender_id, body) values ($1, $2, $3, $4)", [
      messageId, id, gate.user.id, text,
    ]);
    return json({ ok: true, id: messageId });
  }

  if (path === "conversations") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const otherId = cleanText(body?.otherId, 80);
    if (await isBlocked(gate.user.id, otherId)) return json({ error: "blocked" }, 403);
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

  if (path === "blocks") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const blockedId = cleanText(body?.userId, 80);
    if (!blockedId || blockedId === gate.user.id) return json({ error: "invalid_block" }, 400);
    await sql("insert into blocks (blocker_id, blocked_id) values ($1, $2) on conflict do nothing", [gate.user.id, blockedId]);
    return json({ ok: true });
  }

  if (path === "reports") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const body = await readJson(request);
    const targetType = cleanText(body?.targetType, 20);
    const targetId = cleanText(body?.targetId, 80);
    const reason = cleanText(body?.reason, 40);
    if (!["profile", "job", "message"].includes(targetType) || !targetId || !REPORT_REASONS.includes(reason)) {
      return json({ error: "invalid_report" }, 400);
    }
    let targetUserId = cleanText(body?.targetUserId, 80) || null;
    if (targetType === "profile") targetUserId = targetId;
    if (targetType === "job") {
      const jobs = await sql("select family_id from jobs where id = $1", [targetId]);
      targetUserId = jobs[0]?.family_id || targetUserId;
    }
    if (targetType === "message") {
      const conv = await sql("select family_id, worker_id from conversations where id = $1", [targetId]);
      if (conv[0]) targetUserId = conv[0].family_id === gate.user.id ? conv[0].worker_id : conv[0].family_id;
    }
    await sql(
      `insert into reports (id, reporter_id, target_type, target_id, target_user_id, reason, note, status)
       values ($1,$2,$3,$4,$5,$6,$7,'open')`,
      [newId(), gate.user.id, targetType, targetId, targetUserId, reason, cleanMultiline(body?.note, 1000)],
    );
    return json({ ok: true });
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
  const body = await readJson(request);

  if (path === "profile") {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    if (gate.user.role === "family") {
      await sql(
        `update family_profiles set display_name = $1, city = $2, province = $3, about = $4, postal_fsa = $5, updated_at = now()
         where user_id = $6`,
        [
          cleanText(body?.displayName, 80),
          cleanText(body?.city, 80),
          cleanText(body?.province, 40),
          cleanMultiline(body?.about, 2000),
          fsaOf(body?.postalCode || body?.postalFsa),
          gate.user.id,
        ],
      );
    } else {
      const categories = asArray(body?.categories).filter((item) => CATEGORIES.has(item));
      await sql(
        `update worker_profiles set
           display_name = $1, categories = $2, experience_years = $3, certifications = $4, languages = $5,
           rate_min = $6, rate_max = $7, availability = $8, city = $9, province = $10, service_area = $11,
           bio = $12, employment_types = $13, live_arrangements = $14, postal_fsa = $15, skills = $16,
           cert_tags = $17, days = $18, pets_ok = $19, non_smoker = $20, has_licence = $21, has_car = $22,
           special_needs = $23, dementia = $24, tutor_subjects = $25, tutor_grades = $26, cleaning_types = $27,
           updated_at = now()
         where user_id = $28`,
        [
          cleanText(body?.displayName, 80),
          categories,
          asInt(body?.experienceYears, 0),
          cleanText(body?.certifications, 240),
          normalizeLanguages(asArray(body?.languages)),
          asInt(body?.rateMin, 0),
          asInt(body?.rateMax, 0),
          asArray(body?.availability),
          cleanText(body?.city, 80),
          cleanText(body?.province, 40),
          cleanText(body?.serviceArea, 160),
          cleanMultiline(body?.bio, 2000),
          asArray(body?.employmentTypes),
          asArray(body?.liveArrangements),
          fsaOf(body?.postalCode || body?.postalFsa),
          pick(body?.skills, SKILL_SET),
          pick(body?.certTags, CERT_SET),
          pick(body?.days, DAY_SET),
          flag(body?.petsOk),
          flag(body?.nonSmoker),
          flag(body?.hasLicence),
          flag(body?.hasCar),
          flag(body?.specialNeeds),
          flag(body?.dementia),
          asArray(body?.tutorSubjects).filter((item) => SUBJECTS.includes(item)),
          asArray(body?.tutorGrades).filter((item) => GRADES.includes(item)),
          asArray(body?.cleaningTypes).filter((item) => CLEANING.includes(item)),
          gate.user.id,
        ],
      );
    }
    const profile = await profileFor(gate.user);
    return json({ profile, progress: gate.user.role === "worker" ? workerProgress(profile) : null });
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
      status, id, gate.user.id,
    ]);
    if (!rows[0]) return json({ error: "not_found" }, 404);
    if (await isBlocked(rows[0].family_id, rows[0].worker_id)) return json({ error: "blocked" }, 403);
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

  if (path === "admin/reports") {
    if (!(await isAdmin(request))) return json({ error: "admin_required" }, 401);
    const id = cleanText(body?.id, 80);
    const action = cleanText(body?.action, 20);
    const reports = await sql("select * from reports where id = $1", [id]);
    const report = reports[0];
    if (!report) return json({ error: "not_found" }, 404);
    if (action === "dismiss") {
      await sql("update reports set status = 'dismissed', resolved_at = now() where id = $1", [id]);
    } else if (action === "hide") {
      if (report.target_type === "job") await sql("update jobs set status = 'hidden' where id = $1", [report.target_id]);
      if (report.target_type === "profile") await sql("update worker_profiles set hidden = true where user_id = $1", [report.target_user_id || report.target_id]);
      if (report.target_type === "message") await sql("update messages set hidden = true where conversation_id = $1", [report.target_id]);
      await sql("update reports set status = 'hidden', resolved_at = now() where id = $1", [id]);
    } else if (action === "suspend") {
      if (report.target_user_id) {
        await sql("update users set status = 'suspended' where id = $1", [report.target_user_id]);
        await sql("delete from sessions where user_id = $1", [report.target_user_id]);
      }
      await sql("update reports set status = 'suspended', resolved_at = now() where id = $1", [id]);
    } else {
      return json({ error: "invalid_status" }, 400);
    }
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
