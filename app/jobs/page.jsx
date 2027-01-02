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

function JobsInner() {
  const { t, lang, api, user } = useApp();
  const params = useSearchParams();
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, category: params.get("category") || "" });
  const [jobs, setJobs] = useState([]);
  const [selected, setSelected] = useState(null);

  async function load(next = filters) {
    const data = await api(`jobs?${queryOf(next)}`);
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
      <SearchFilters t={t} lang={lang} filters={filters} update={update} mode="jobs" reset={() => {
        const next = { ...EMPTY_FILTERS };
        setFilters(next);
        load(next);
      }} />
      <p className="meta">{t.sampleNote}</p>
      <p className="notice">{t.contactPrivate}</p>
      {jobs.length === 0 ? <p className="empty">{t.noJobs}</p> : (
        <div className="jobs-layout">
          <div className="job-list">
            {jobs.map((job) => (
              <button type="button" key={job.id} className={`job-card ${selected?.id === job.id ? "selected" : ""}`} onClick={() => setSelected(job)}>
                <h3>{job.title}</h3>
                <p className="meta">{t[job.category]} · {job.city}, {job.province}{job.distanceKm != null ? ` · ${t.kmAway.replace("{n}", job.distanceKm)}` : ""}</p>
                <p>${job.payMin}–${job.payMax}{t.perHour} · {job.schedule}</p>
                {job.matchPercent ? <p className="match-pill">{job.matchPercent}% {t.matchPercent}</p> : null}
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
                <span className="chip">{(selected.languages || []).map((item) => displayLanguage(item, lang)).join(" / ")}</span>
              </div>
              <div className="chip-row">
                {(selected.skills || []).map((key) => <span className="chip" key={key}>{t[key] || key}</span>)}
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
