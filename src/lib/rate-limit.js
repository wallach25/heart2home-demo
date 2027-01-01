import { sql } from "./db.js";
import { newId } from "./crypto.js";

function clientKey(request) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0].trim();
  return first || "local";
}

export async function allowAuthAttempt(request, action, email, limit, windowMinutes) {
  const bucket = `${action}:${clientKey(request)}:${String(email || "").toLowerCase()}`;
  await sql("delete from auth_rate_limits where created_at < now() - interval '1 day'");
  const rows = await sql(
    `select count(*)::int as n
     from auth_rate_limits
     where bucket = $1 and created_at > now() - make_interval(mins => $2)`,
    [bucket, windowMinutes],
  );
  if ((rows[0]?.n || 0) >= limit) return false;
  await sql("insert into auth_rate_limits (id, bucket) values ($1, $2)", [newId(), bucket]);
  return true;
}
