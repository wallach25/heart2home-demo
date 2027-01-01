import centroids from "./fsa-centroids.json";

export function normalizePostal(value) {
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function fsaOf(value) {
  const postal = normalizePostal(value);
  if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]/.test(postal)) return "";
  return postal.slice(0, 3);
}

export function lookupFsa(value) {
  const fsa = fsaOf(value);
  if (!fsa || !centroids[fsa]) return null;
  return { fsa, ...centroids[fsa] };
}

export function distanceKm(fromPostal, toPostal) {
  const a = lookupFsa(fromPostal);
  const b = lookupFsa(toPostal);
  if (!a || !b) return null;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function approxKm(km) {
  if (km == null || !Number.isFinite(km)) return null;
  if (km < 1) return 1;
  return Math.round(km);
}
