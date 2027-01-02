"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "../../../components/Providers.jsx";
import { ReportBlock } from "../../../components/ReportBlock.jsx";
import { displayLanguage } from "../../../lib/languages.js";

export default function JobDetailPage() {
  const { t, lang, api, user } = useApp();
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [application, setApplication] = useState(null);
  const [coverNote, setCoverNote] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    const data = await api(`jobs/${id}`);
    setJob(data.job);
    setApplication(data.application);
  }

  useEffect(() => { load().catch(() => setJob(null)); }, [id]);

  if (!job) return <div className="wrap page-head"><p className="empty">{t.notFound}</p></div>;

  async function apply() {
    if (!user) return router.push("/login");
    await api(`jobs/${id}/apply`, { method: "POST", body: { coverNote } });
    setStatus(t.applied);
    await load();
  }

  return (
    <div className="wrap section">
      <article className="job-detail">
        <h1>{job.title}</h1>
        <p className="meta">{job.familyName} · {job.city}, {job.province}</p>
        <p>{job.description}</p>
        <div className="job-meta">
          <span className="chip">{t[job.category]}</span>
          {job.schedule ? <span className="chip">{job.schedule}</span> : null}
          <span className="chip">{job.hoursPerWeek} h</span>
          <span className="chip">${job.payMin}–${job.payMax}{t.perHour}</span>
          <span className="chip">{(job.languages || []).map((item) => displayLanguage(item, lang)).join(" / ")}</span>
        </div>
        <div className="chip-row">
          {(job.skills || []).map((key) => <span className="chip" key={key}>{t[key] || key}</span>)}
        </div>
        <p><strong>{t.requirements}:</strong> {job.requirements}</p>
        <p className="notice">{t.contactPrivate}</p>
        <p className="notice">{t.paymentsNote}</p>
        <ReportBlock targetType="job" targetId={job.id} targetUserId={job.familyId} />
        {user?.role === "family" && user.id === job.familyId ? <p><a className="btn btn-coral" href={`/find-care?job=${job.id}`}>{t.matchResults}</a></p> : null}
        {user?.role === "worker" ? (
          application ? <p className="ok">{t.applied}: {application.status}</p> : (
            <div className="stack">
              <div className="field">
                <label>{t.coverNote}</label>
                <textarea rows={3} value={coverNote} onChange={(e) => setCoverNote(e.target.value)} />
              </div>
              <button type="button" className="btn btn-coral" onClick={apply}>{t.apply}</button>
            </div>
          )
        ) : (
          <p><Link href={user ? "/dashboard" : "/login"}>{user ? t.dashboard : t.login}</Link></p>
        )}
        {status ? <p className="ok">{status}</p> : null}
      </article>
    </div>
  );
}
