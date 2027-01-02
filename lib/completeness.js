export function workerArea(profile) {
  return Boolean(profile?.city || profile?.service_area || profile?.serviceArea || profile?.postal_fsa || profile?.postalFsa);
}

export function workerComplete(profile) {
  const categories = profile?.categories || [];
  const rate = Number(profile?.rate_min ?? profile?.rateMin ?? 0);
  return categories.length > 0 && workerArea(profile) && rate > 0;
}

export function workerProgress(profile) {
  const checks = [
    ["category", (profile?.categories || []).length > 0],
    ["area", workerArea(profile)],
    ["rate", Number(profile?.rate_min ?? profile?.rateMin ?? 0) > 0],
    ["languages", (profile?.languages || []).length > 0],
    ["availability", (profile?.availability || []).length > 0],
    ["skills", (profile?.skills || []).length > 0],
    ["bio", Boolean(String(profile?.bio || "").trim())],
  ];
  const done = checks.filter(([, ok]) => ok).length;
  return {
    complete: workerComplete(profile),
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter(([, ok]) => !ok).map(([key]) => key),
  };
}
