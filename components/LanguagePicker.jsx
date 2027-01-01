"use client";

import { useMemo, useState } from "react";
import { CORE_LANGUAGES, canonicalLanguage, displayLanguage, normalizeLanguages, searchLanguages } from "../lib/languages.js";

export function LanguagePicker({ t, lang, value, onChange }) {
  const selected = normalizeLanguages(value);
  const extras = selected.filter((item) => !CORE_LANGUAGES.includes(item));
  const [otherOpen, setOtherOpen] = useState(extras.length > 0);
  const [query, setQuery] = useState("");
  const matches = useMemo(() => searchLanguages(query, lang).slice(0, 8), [query, lang]);

  function setLanguages(next) {
    onChange(normalizeLanguages(next));
  }

  function toggle(code) {
    setLanguages(selected.includes(code) ? selected.filter((item) => item !== code) : [...selected, code]);
  }

  function addOther(raw) {
    const canonical = canonicalLanguage(raw);
    if (!canonical || CORE_LANGUAGES.includes(canonical)) {
      if (canonical) toggle(canonical);
      setQuery("");
      return;
    }
    if (!selected.includes(canonical)) setLanguages([...selected, canonical]);
    setQuery("");
    setOtherOpen(true);
  }

  return (
    <div className="language-picker">
      <div className="chip-row">
        {CORE_LANGUAGES.map((code) => (
          <button type="button" key={code} className={`pill ${selected.includes(code) ? "on" : ""}`} onClick={() => toggle(code)}>
            {code}
          </button>
        ))}
        <button type="button" className={`pill ${otherOpen || extras.length ? "on" : ""}`} onClick={() => setOtherOpen((open) => !open)}>
          {t.otherLanguage}
        </button>
      </div>
      {extras.length ? (
        <div className="chip-row">
          {extras.map((item) => (
            <button type="button" key={item} className="pill on" onClick={() => toggle(item)}>
              {displayLanguage(item, lang)} ×
            </button>
          ))}
        </div>
      ) : null}
      {otherOpen ? (
        <div className="other-language">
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
