import { approxKm, distanceKm } from "./geo.js";
import { languageOverlap } from "./languages.js";

function overlap(a, b) {
  const right = new Set(b || []);
  return (a || []).filter((item) => right.has(item));
}

function rateFit(workerMin, workerMax, payMin, payMax) {
  if (!workerMin || (!payMin && !payMax)) return 0.55;
  const low = payMin || payMax;
  const high = payMax || payMin;
  const wHigh = workerMax || workerMin;
  if (workerMin <= high && wHigh >= low) return 1;
  const gap = workerMin > high ? workerMin - high : low - wHigh;
  if (gap <= 3) return 0.7;
  if (gap <= 6) return 0.4;
  return 0.15;
}

export function scoreMatch(worker, job, originPostal) {
  const reasons = [];
  let score = 0;

  const categoryHit = (worker.categories || []).includes(job.category);
  if (categoryHit) {
    score += 28;
    reasons.push("category");
  }

  const workerPostal = worker.postalFsa || worker.postal_fsa || "";
  const jobPostal = job.postalFsa || job.postal_fsa || "";
  const searchingFromWorker = originPostal && workerPostal && originPostal === workerPostal && jobPostal;
  const km = searchingFromWorker
    ? distanceKm(workerPostal, jobPostal)
    : distanceKm(originPostal || jobPostal, workerPostal);
  if (km != null) {
    if (km <= 10) score += 18;
    else if (km <= 25) score += 14;
    else if (km <= 50) score += 9;
    else if (km <= 100) score += 4;
    if (km <= 50) reasons.push("distance");
  } else if (worker.city && job.city && worker.city.toLowerCase() === job.city.toLowerCase()) {
    score += 12;
    reasons.push("distance");
  }

  const langs = languageOverlap(worker.languages, job.languages);
  if (langs.length) {
    score += Math.min(14, 8 + langs.length * 3);
    reasons.push("language");
  }

  const avail = overlap(worker.availability, [...(job.times || []), ...(job.days || []), job.liveArrangement === "live-in" ? "livein" : ""].filter(Boolean));
  if (avail.length || (job.liveArrangement && (worker.liveArrangements || []).includes(job.liveArrangement))) {
    score += 10;
    reasons.push("availability");
  }

  const fit = rateFit(worker.rateMin ?? worker.rate_min, worker.rateMax ?? worker.rate_max, job.payMin ?? job.pay_min, job.payMax ?? job.pay_max);
  score += Math.round(fit * 12);
  if (fit >= 0.7) reasons.push("rate");

  const skills = overlap(worker.skills, job.skills);
  if (skills.length) {
    score += Math.min(18, skills.length * 4);
    reasons.push("skills");
  }

  const percent = Math.max(1, Math.min(99, Math.round(score)));
  return {
    percent,
    reasons,
    distanceKm: approxKm(km),
    matchedSkills: skills,
  };
}
