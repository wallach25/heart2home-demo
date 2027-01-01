"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { AVAILABILITY, CATEGORIES, LANGUAGES, PROVINCES } from "../../lib/copy.js";

function FindInner() {
  const { t, api, user } = useApp();
  const params = useSearchParams();
  const [filters, setFilters] = useState({
    category: params.get("category") || "",
    city: "",
    province: "",
    language: "",
    availability: "",
    maxRate: "",
    minExp: "",
    q: "",
  });
  const [workers, setWorkers] = useState([]);

  async function load(next = filters) {
    const query = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => { if (value) query.set(key, value); });
    const data = await api(`workers?${query.toString()}`);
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
      </div>
      <div className="filters">
        <input className="search" placeholder={t.search} value={filters.q} onChange={(e) => update("q", e.target.value)} />
        <select value={filters.category} onChange={(e) => update("category", e.target.value)}>
          <option value="">{t.all} · {t.category}</option>
          {CATEGORIES.map((key) => <option key={key} value={key}>{t[key]}</option>)}
        </select>
        <input placeholder={t.city} value={filters.city} onChange={(e) => update("city", e.target.value)} />
        <select value={filters.province} onChange={(e) => update("province", e.target.value)}>
          <option value="">{t.all} · {t.province}</option>
          {PROVINCES.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
        <select value={filters.language} onChange={(e) => update("language", e.target.value)}>
          <option value="">{t.all} · {t.language}</option>
          {LANGUAGES.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
        <select value={filters.availability} onChange={(e) => update("availability", e.target.value)}>
          <option value="">{t.all} · {t.availability}</option>
          {AVAILABILITY.map((key) => <option key={key} value={key}>{t[key]}</option>)}
        </select>
        <input placeholder={t.maxRate} value={filters.maxRate} onChange={(e) => update("maxRate", e.target.value)} />
        <input placeholder={t.minExp} value={filters.minExp} onChange={(e) => update("minExp", e.target.value)} />
        <button type="button" className="btn btn-ghost" onClick={() => {
          const next = { category: "", city: "", province: "", language: "", availability: "", maxRate: "", minExp: "", q: "" };
          setFilters(next);
          load(next);
        }}>{t.reset}</button>
      </div>
      <p className="meta">{t.sampleNote}</p>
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
                <p className="meta">{worker.city}, {worker.province} · {worker.experienceYears} {t.years}</p>
                <div className="rate-row">
                  <span className="rate">${worker.rateMin}–${worker.rateMax}{t.perHour}</span>
                  <span>{(worker.languages || []).join(" / ")}</span>
                </div>
                <div className="chip-row">
                  {(worker.availability || []).map((key) => <span className="chip" key={key}>{t[key] || key}</span>)}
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
