"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { EMPTY_FILTERS, SearchFilters } from "../../components/SearchFilters.jsx";
import { displayLanguage } from "../../lib/languages.js";

function queryOf(filters) {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value === true) query.set(key, "1");
    else if (value && value !== "__other") query.set(key, value);
  });
  return query.toString();
}

function FindInner() {
  const { t, lang, api, user } = useApp();
  const params = useSearchParams();
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, category: params.get("category") || "", sort: "match" });
  const [workers, setWorkers] = useState([]);

  async function load(next = filters) {
    const data = await api(`workers?${queryOf(next)}`);
    setWorkers(data.workers);
  }

  useEffect(() => { load().catch(() => setWorkers([])); }, []);

  function update(key, value) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    load(next).catch(() => setWorkers([]));
  }

  async function toggleSave(worker) {
    if (!user || user.role !== "family") return;
    if (worker.saved) await api(`favorites?workerId=${worker.id}`, { method: "DELETE" });
    else await api("favorites", { method: "POST", body: { workerId: worker.id } });
    await load();
  }

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{t.findTitle}</h1>
        <p className="lead">{t.findSub}</p>
        <p><Link className="btn btn-coral" href="/find-care">{t.findCareTwoMin}</Link></p>
      </div>
      <SearchFilters t={t} lang={lang} filters={filters} update={update} mode="workers" reset={() => {
        const next = { ...EMPTY_FILTERS, sort: "match" };
        setFilters(next);
        load(next);
      }} />
      <p className="meta">{t.sampleNote}</p>
      <p className="notice">{t.contactPrivate}</p>
      {workers.length === 0 ? <p className="empty">{t.noWorkers}</p> : (
        <div className="card-grid">
          {workers.map((worker) => (
            <article className="provider-card" key={worker.id}>
              <div className="provider-photo">
                <img src={worker.photo || "/photos/heroCare.jpg"} alt="" />
                <span className="badge">{(worker.categories || []).map((key) => t[key]).join(" · ")}</span>
              </div>
              <div className="body">
                <h3>{worker.name}</h3>
                <p className="meta">{worker.city}, {worker.province} · {worker.experienceYears} {t.years}{worker.distanceKm != null ? ` · ${t.kmAway.replace("{n}", worker.distanceKm)}` : ""}</p>
                {worker.matchPercent ? <p className="match-pill">{worker.matchPercent}% {t.matchPercent}</p> : null}
                <div className="rate-row">
                  <span className="rate">${worker.rateMin}–${worker.rateMax}{t.perHour}</span>
                  <span>{(worker.languages || []).map((item) => displayLanguage(item, lang)).join(" / ")}</span>
                </div>
                <div className="chip-row">
                  {(worker.skills || []).slice(0, 4).map((key) => <span className="chip" key={key}>{t[key] || key}</span>)}
                </div>
                <div className="row-actions">
                  <Link className="btn btn-forest" href={`/workers/${worker.id}`}>{t.viewProfile}</Link>
                  {user?.role === "family" ? (
                    <button type="button" className="btn btn-ghost" onClick={() => toggleSave(worker)}>
                      {worker.saved ? t.saved : t.save}
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FindPage() {
  return <Suspense fallback={<div className="wrap page-head"><p>…</p></div>}><FindInner /></Suspense>;
}
