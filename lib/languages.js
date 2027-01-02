export const CORE_LANGUAGES = ["EN", "FR", "AR", "HI", "IT"];
export const PRIMARY_LANGUAGES = ["EN", "FR"];
export const OTHER_CORE_LANGUAGES = ["AR", "HI", "IT"];

const CORE_LABELS = {
  EN: { en: "English", fr: "Anglais" },
  FR: { en: "French", fr: "Français" },
  AR: { en: "Arabic", fr: "Arabe" },
  HI: { en: "Hindi", fr: "Hindi" },
  IT: { en: "Italian", fr: "Italien" },
};

export const COMMON_LANGUAGES = [
  { id: "Spanish", en: "Spanish", fr: "Espagnol", aliases: ["es", "espanol", "español", "castilian"] },
  { id: "Portuguese", en: "Portuguese", fr: "Portugais", aliases: ["pt", "portugues", "português"] },
  { id: "Mandarin", en: "Mandarin", fr: "Mandarin", aliases: ["zh", "chinese", "chinois", "putonghua"] },
  { id: "Cantonese", en: "Cantonese", fr: "Cantonais", aliases: ["yue", "cantonais"] },
  { id: "Punjabi", en: "Punjabi", fr: "Pendjabi", aliases: ["pa", "panjabi", "pendjabi"] },
  { id: "Tagalog", en: "Tagalog", fr: "Tagalog", aliases: ["tl", "filipino", "pilipino"] },
  { id: "German", en: "German", fr: "Allemand", aliases: ["de", "deutsch", "allemand"] },
  { id: "Greek", en: "Greek", fr: "Grec", aliases: ["el", "grec"] },
  { id: "Polish", en: "Polish", fr: "Polonais", aliases: ["pl", "polski", "polonais"] },
  { id: "Ukrainian", en: "Ukrainian", fr: "Ukrainien", aliases: ["uk", "ukrainien"] },
  { id: "Russian", en: "Russian", fr: "Russe", aliases: ["ru", "russe"] },
  { id: "Vietnamese", en: "Vietnamese", fr: "Vietnamien", aliases: ["vi", "vietnamien"] },
  { id: "Korean", en: "Korean", fr: "Coréen", aliases: ["ko", "coreen", "coréen"] },
  { id: "Japanese", en: "Japanese", fr: "Japonais", aliases: ["ja", "japonais"] },
  { id: "Tamil", en: "Tamil", fr: "Tamoul", aliases: ["ta", "tamoul"] },
  { id: "Urdu", en: "Urdu", fr: "Ourdou", aliases: ["ur", "ourdou"] },
  { id: "Persian", en: "Persian", fr: "Persan", aliases: ["fa", "farsi", "persan"] },
  { id: "Haitian Creole", en: "Haitian Creole", fr: "Créole haïtien", aliases: ["ht", "creole", "créole", "kreyol"] },
  { id: "Romanian", en: "Romanian", fr: "Roumain", aliases: ["ro", "roumain"] },
  { id: "Turkish", en: "Turkish", fr: "Turc", aliases: ["tr", "turc"] },
  { id: "Dutch", en: "Dutch", fr: "Néerlandais", aliases: ["nl", "neerlandais", "néerlandais"] },
  { id: "Bengali", en: "Bengali", fr: "Bengali", aliases: ["bn", "bangla"] },
  { id: "Gujarati", en: "Gujarati", fr: "Goudjarati", aliases: ["gu", "goudjarati"] },
  { id: "Somali", en: "Somali", fr: "Somali", aliases: ["so"] },
  { id: "Amharic", en: "Amharic", fr: "Amharique", aliases: ["am", "amharique"] },
  { id: "Hebrew", en: "Hebrew", fr: "Hébreu", aliases: ["he", "hebreu", "hébreu"] },
  { id: "Inuktitut", en: "Inuktitut", fr: "Inuktitut", aliases: ["iu"] },
  { id: "Cree", en: "Cree", fr: "Cri", aliases: ["cr", "cri"] },
  { id: "Ojibwe", en: "Ojibwe", fr: "Ojibwé", aliases: ["oj", "ojibwa", "ojibwé"] },
];

const CORE_ALIASES = {
  EN: ["en", "english", "anglais"],
  FR: ["fr", "french", "francais", "français"],
  AR: ["ar", "arabic", "arabe"],
  HI: ["hi", "hindi"],
  IT: ["it", "italian", "italien"],
};

function fold(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function canonicalLanguage(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const key = fold(raw);
  for (const code of CORE_LANGUAGES) {
    if (fold(code) === key || CORE_ALIASES[code].includes(key)) return code;
  }
  for (const language of COMMON_LANGUAGES) {
    const names = [language.id, language.en, language.fr, ...(language.aliases || [])].map(fold);
    if (names.includes(key)) return language.id;
  }
  return raw.replace(/\s+/g, " ").slice(0, 40);
}

export function normalizeLanguages(values) {
  const list = [];
  for (const value of values || []) {
    const canonical = canonicalLanguage(value);
    if (canonical && !list.some((item) => fold(item) === fold(canonical))) list.push(canonical);
  }
  return list;
}

export function languagesMatch(have, wanted) {
  const needle = fold(canonicalLanguage(wanted) || wanted);
  if (!needle) return true;
  return (have || []).some((item) => fold(canonicalLanguage(item) || item) === needle);
}

export function languageOverlap(left, right) {
  return (left || []).filter((item) => languagesMatch(right, item));
}

export function displayLanguage(value, lang = "en") {
  const canonical = canonicalLanguage(value);
  if (CORE_LABELS[canonical]) return CORE_LABELS[canonical][lang === "fr" ? "fr" : "en"];
  const found = COMMON_LANGUAGES.find((item) => item.id === canonical);
  if (!found) return canonical || value;
  return lang === "fr" ? found.fr : found.en;
}

export function searchLanguages(query, lang = "en") {
  const needle = fold(query);
  return COMMON_LANGUAGES.filter((item) => {
    if (!needle) return true;
    const hay = [item.id, item.en, item.fr, ...(item.aliases || [])].map(fold).join(" ");
    return hay.includes(needle);
  }).map((item) => ({ id: item.id, label: lang === "fr" ? item.fr : item.en }));
}
