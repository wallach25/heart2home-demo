"use client";

import { CERTS, CLEANING, DAYS, GRADES, JOB_TYPES, RADII, SKILLS, SUBJECTS, TIMES } from "../lib/catalog.js";
import { CATEGORIES, PROVINCES } from "../lib/copy.js";
import { OTHER_CORE_LANGUAGES, PRIMARY_LANGUAGES, canonicalLanguage, displayLanguage, searchLanguages } from "../lib/languages.js";

export function SearchFilters({ t, lang = "en", filters, update, reset, mode }) {
  const selectedLanguage = filters.language && filters.language !== "__other" ? canonicalLanguage(filters.language) : "";
  const otherFilter = filters.language === "__other" || (selectedLanguage && !PRIMARY_LANGUAGES.includes(selectedLanguage));
  const typedLanguage = selectedLanguage && !PRIMARY_LANGUAGES.includes(selectedLanguage) && !OTHER_CORE_LANGUAGES.includes(selectedLanguage)
    ? filters.language
    : "";
  const languageSuggestions = otherFilter ? searchLanguages(typedLanguage, lang).slice(0, 8) : [];
  const skills = filters.category ? SKILLS[filters.category] || [] : Object.values(SKILLS).flat();
  return (
    <div className="filters">
      <input className="search" placeholder={t.search} value={filters.q} onChange={(e) => update("q", e.target.value)} />
      <select value={filters.category} onChange={(e) => update("category", e.target.value)}>
        <option value="">{t.all} · {t.category}</option>
        {CATEGORIES.map((key) => <option key={key} value={key}>{t[key]}</option>)}
      </select>
      <input placeholder={t.postalCode} value={filters.postal} onChange={(e) => update("postal", e.target.value)} />
      <select value={filters.radius} onChange={(e) => update("radius", e.target.value)}>
        <option value="">{t.anyDistance}</option>
        {RADII.map((km) => <option key={km} value={km}>{km} km</option>)}
      </select>
      <input placeholder={t.city} value={filters.city} onChange={(e) => update("city", e.target.value)} />
      <select value={filters.province} onChange={(e) => update("province", e.target.value)}>
        <option value="">{t.all} · {t.province}</option>
        {PROVINCES.map((code) => <option key={code} value={code}>{code}</option>)}
      </select>
      <select
        value={otherFilter ? "__other" : filters.language}
        onChange={(e) => update("language", e.target.value === "__other" ? "__other" : e.target.value)}
      >
        <option value="">{t.all} · {t.language}</option>
        {PRIMARY_LANGUAGES.map((code) => <option key={code} value={code}>{displayLanguage(code, lang)}</option>)}
        <option value="__other">{t.otherLanguage}</option>
      </select>
      {otherFilter ? (
        <div className="other-language filter-language">
          <div className="chip-row">
            {OTHER_CORE_LANGUAGES.map((code) => (
              <button type="button" key={code} className={`pill ${selectedLanguage === code ? "on" : ""}`} onClick={() => update("language", code)}>
                {displayLanguage(code, lang)}
              </button>
            ))}
          </div>
          <input
            placeholder={t.otherLanguageFilter}
            value={typedLanguage}
            onChange={(e) => update("language", e.target.value || "__other")}
          />
          <div className="chip-row">
            {languageSuggestions.map((item) => (
              <button type="button" key={item.id} className={`pill ${selectedLanguage === item.id ? "on" : ""}`} onClick={() => update("language", item.id)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <select value={filters.live} onChange={(e) => update("live", e.target.value)}>
        <option value="">{t.all} · {t.liveFilter}</option>
        <option value="live-in">{t.livein}</option>
        <option value="live-out">{t.liveout}</option>
      </select>
      <select value={filters.jobType} onChange={(e) => update("jobType", e.target.value)}>
        <option value="">{t.all} · {t.jobType}</option>
        {JOB_TYPES.map((key) => <option key={key} value={key}>{key === "one-time" ? t.oneTime : key === "part-time" ? t.partTime : key === "full-time" ? t.fullTime : t.urgent}</option>)}
      </select>
      <select value={filters.sort} onChange={(e) => update("sort", e.target.value)}>
        <option value="match">{t.sortMatch}</option>
        <option value="distance">{t.sortDistance}</option>
        <option value="rate">{t.sortRate}</option>
        <option value="newest">{t.sortNewest}</option>
      </select>
      <details className="more-filters">
        <summary>{t.moreFilters}</summary>
        <div className="filters">
          <select value={filters.day} onChange={(e) => update("day", e.target.value)}>
            <option value="">{t.all} · {t.days}</option>
            {DAYS.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          <select value={filters.time} onChange={(e) => update("time", e.target.value)}>
            <option value="">{t.all} · {t.times}</option>
            {TIMES.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          {mode === "jobs" ? <input type="date" value={filters.startAfter} onChange={(e) => update("startAfter", e.target.value)} /> : null}
          <input placeholder={mode === "jobs" ? t.minPay : t.maxRate} value={mode === "jobs" ? filters.minPay : filters.maxRate} onChange={(e) => update(mode === "jobs" ? "minPay" : "maxRate", e.target.value)} />
          <input placeholder={t.minExp} value={filters.minExp} onChange={(e) => update("minExp", e.target.value)} />
          <select value={filters.cert} onChange={(e) => update("cert", e.target.value)}>
            <option value="">{t.all} · {t.certTags}</option>
            {CERTS.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          <select value={filters.skill} onChange={(e) => update("skill", e.target.value)}>
            <option value="">{t.all} · {t.skills}</option>
            {skills.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          <select value={filters.subject} onChange={(e) => update("subject", e.target.value)}>
            <option value="">{t.all} · {t.tutorSubject}</option>
            {SUBJECTS.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          <select value={filters.grade} onChange={(e) => update("grade", e.target.value)}>
            <option value="">{t.all} · {t.tutorGrade}</option>
            {GRADES.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          <select value={filters.cleaning} onChange={(e) => update("cleaning", e.target.value)}>
            <option value="">{t.all} · {t.cleaningType}</option>
            {CLEANING.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
          <label className="check"><input type="checkbox" checked={filters.petsOk} onChange={(e) => update("petsOk", e.target.checked)} /> {t.petsOk}</label>
          <label className="check"><input type="checkbox" checked={filters.nonSmoker} onChange={(e) => update("nonSmoker", e.target.checked)} /> {t.nonSmoker}</label>
          <label className="check"><input type="checkbox" checked={filters.licence} onChange={(e) => update("licence", e.target.checked)} /> {t.licence}</label>
          <label className="check"><input type="checkbox" checked={filters.car} onChange={(e) => update("car", e.target.checked)} /> {t.car}</label>
          <label className="check"><input type="checkbox" checked={filters.specialNeeds} onChange={(e) => update("specialNeeds", e.target.checked)} /> {t.specialNeeds}</label>
          <label className="check"><input type="checkbox" checked={filters.dementia} onChange={(e) => update("dementia", e.target.checked)} /> {t.dementia}</label>
        </div>
      </details>
      <button type="button" className="btn btn-ghost" onClick={reset}>{t.reset}</button>
    </div>
  );
}

export const EMPTY_FILTERS = {
  category: "",
  city: "",
  province: "",
  language: "",
  availability: "",
  maxRate: "",
  minPay: "",
  minExp: "",
  q: "",
  postal: "",
  radius: "",
  live: "",
  jobType: "",
  day: "",
  time: "",
  cert: "",
  skill: "",
  subject: "",
  grade: "",
  cleaning: "",
  startAfter: "",
  petsOk: false,
  nonSmoker: false,
  licence: false,
  car: false,
  specialNeeds: false,
  dementia: false,
  sort: "newest",
};
