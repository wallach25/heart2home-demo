"use client";

import { useMemo, useState } from "react";
import {
  OTHER_CORE_LANGUAGES,
  PRIMARY_LANGUAGES,
  canonicalLanguage,
  displayLanguage,
  normalizeLanguages,
  searchLanguages,
} from "../lib/languages.js";

export function LanguagePicker({ t, lang, value, onChange }) {
  const selected = normalizeLanguages(value);
  const extras = selected.filter((item) => !PRIMARY_LANGUAGES.includes(item));
  const [otherOpen, setOtherOpen] = useState(extras.length > 0);
  const [query, setQuery] = useState("");
  const matches = useMemo(() => searchLanguages(query, lang).slice(0, 8), [query, lang]);
  const extraChips = extras.filter((item) => !OTHER_CORE_LANGUAGES.includes(item));

  function setLanguages(next) {
    onChange(normalizeLanguages(next));
  }

  function toggle(code) {
    setLanguages(selected.includes(code) ? selected.filter((item) => item !== code) : [...selected, code]);
  }

  function addOther(raw) {
    const canonical = canonicalLanguage(raw);
    if (!canonical) return;
    if (!selected.includes(canonical)) setLanguages([...selected, canonical]);
    setQuery("");
    setOtherOpen(true);
  }

  return (
    <div className="language-picker">
      <div className="chip-row">
        {PRIMARY_LANGUAGES.map((code) => (
          <button type="button" key={code} className={`pill ${selected.includes(code) ? "on" : ""}`} onClick={() => toggle(code)}>
            {displayLanguage(code, lang)}
          </button>
        ))}
        <button
          type="button"
          className={`pill ${otherOpen || extras.length ? "on" : ""}`}
          onClick={() => setOtherOpen((open) => !open)}
        >
          {t.otherLanguage}
        </button>
      </div>
      {otherOpen ? (
        <div className="other-language">
          <div className="chip-row">
            {OTHER_CORE_LANGUAGES.map((code) => (
              <button type="button" key={code} className={`pill ${selected.includes(code) ? "on" : ""}`} onClick={() => toggle(code)}>
                {displayLanguage(code, lang)}
              </button>
            ))}
          </div>
          {extraChips.length ? (
            <div className="chip-row">
              {extraChips.map((item) => (
                <button type="button" key={item} className="pill on" onClick={() => toggle(item)}>
                  {displayLanguage(item, lang)} ×
                </button>
              ))}
            </div>
          ) : null}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.otherLanguageSearch}
            aria-label={t.otherLanguageSearch}
          />
          <div className="chip-row">
            {matches.map((item) => (
              <button type="button" key={item.id} className={`pill ${selected.includes(item.id) ? "on" : ""}`} onClick={() => addOther(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          {query.trim() ? (
            <button type="button" className="btn btn-ghost" onClick={() => addOther(query)}>{t.addLanguage}</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
