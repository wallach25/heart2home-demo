"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { CATEGORIES, LANGUAGES, PROVINCES } from "../../lib/copy.js";

function JobsInner() {
  const { t, api, user } = useApp();
  const params = useSearchParams();
  const [filters, setFilters] = useState({
    category: params.get("category") || "",
    city: "",
    province: "",
    language: "",
    minPay: "",
    q: "",
  });
  const [jobs, setJobs] = useState([]);
  const [selected, setSelected] = useState(null);

  async function load(next = filters) {
    const query = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => { if (value) query.set(key, value); });
    const data = await api(`jobs?${query.toString()}`);
    setJobs(data.jobs);
    setSelected((current) => data.jobs.find((job) => job.id === current?.id) || data.jobs[0] || null);
  }

  useEffect(() => { load().catch(() => setJobs([])); }, []);

  function update(key, value) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    load(next).catch(() => setJobs([]));
  }

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{t.jobsTitle}</h1>
        <p className="lead">{t.jobsSub}</p>
      </div>
      {user?.role === "family" ? <p><Link className="btn btn-coral" href="/jobs/new">{t.postJob}</Link></p> : null}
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
        <input placeholder={t.minPay} value={filters.minPay} onChange={(e) => update("minPay", e.target.value)} />
      </div>
      <p className="meta">{t.sampleNote}</p>
      {jobs.length === 0 ? <p className="empty">{t.noJobs}</p> : (
        <div className="jobs-layout">
          <div className="job-list">
            {jobs.map((job) => (
              <button type="button" key={job.id} className={`job-card ${selected?.id === job.id ? "selected" : ""}`} onClick={() => setSelected(job)}>
                <h3>{job.title}</h3>
                <p className="meta">{t[job.category]} · {job.city}, {job.province}</p>
                <p>${job.payMin}–${job.payMax}{t.perHour} · {job.schedule}</p>
              </button>
            ))}
          </div>
          {selected ? (
            <article className="job-detail">
              <h2>{selected.title}</h2>
              <p>{selected.description}</p>
              <div className="job-meta">
                <span className="chip">{t[selected.category]}</span>
                <span className="chip">{selected.city}, {selected.province}</span>
                <span className="chip">${selected.payMin}–${selected.payMax}{t.perHour}</span>
                <span className="chip">{selected.hoursPerWeek} h</span>
              </div>
              <p><strong>{t.requirements}:</strong> {selected.requirements}</p>
              <p className="meta">{selected.applicants} {t.applications.toLowerCase()}</p>
              <Link className="btn btn-forest" href={`/jobs/${selected.id}`}>{t.viewProfile}</Link>
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default function JobsPage() {
  return <Suspense fallback={<div className="wrap page-head"><p>…</p></div>}><JobsInner /></Suspense>;
}
