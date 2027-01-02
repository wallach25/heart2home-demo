"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";

export default function DashboardPage() {
  const { t, api, user } = useApp();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [progress, setProgress] = useState(null);

  async function load() {
    if (!user) return;
    const apps = await api("applications");
    setApplications(apps.applications);
    const invites = await api("invitations");
    setInvitations(invites.invitations);
    if (user.role === "family") {
      const mine = await api("jobs?mine=1");
      setJobs(mine.jobs);
      const favs = await api("favorites");
      setFavourites(favs.workers);
    } else {
      const rec = await api("jobs/recommended");
      setRecommended(rec.jobs || []);
      setProgress(rec.progress || null);
    }
  }

  useEffect(() => { load().catch(() => undefined); }, [user]);

  if (!user) return <div className="wrap page-head"><p><Link href="/login">{t.login}</Link></p></div>;

  async function setJobStatus(id, status) {
    await api(`jobs/${id}`, { method: "PATCH", body: { status } });
    await load();
  }

  async function setAppStatus(id, status) {
    await api(`applications/${id}`, { method: "PATCH", body: { status } });
    await load();
  }

  async function setInvite(id, status) {
    await api(`invitations/${id}`, { method: "PATCH", body: { status } });
    await load();
  }

  return (
    <div className="wrap section">
      <div className="page-head">
        <h1>{user.role === "family" ? t.familyDash : t.workerDash}</h1>
        <p className="lead">{user.profile?.display_name || user.email}</p>
      </div>
      <div className="row-actions">
        <Link className="btn btn-ghost" href="/profile">{t.profile}</Link>
        <Link className="btn btn-ghost" href="/messages">{t.messages}</Link>
        {user.role === "family" ? <Link className="btn btn-coral" href="/find-care">{t.findCareTwoMin}</Link> : <Link className="btn btn-coral" href="/jobs">{t.navJobs}</Link>}
      </div>
      {user.role === "worker" && progress && !progress.complete ? (
        <div className="progress-card panel">
          <strong>{t.completeProfile}</strong>
          <p className="meta">{t.profileProgress}: {progress.percent}%</p>
          <div className="progress"><span style={{ width: `${progress.percent}%` }} /></div>
          <p className="notice">{t.completeProfileHelp}</p>
          <Link className="btn btn-forest" href="/profile">{t.profile}</Link>
        </div>
      ) : null}
      <p className="notice">{t.emailLater}</p>
      <p className="notice">{t.paymentsNote}</p>

      {user.role === "family" ? (
        <div className="dash-grid">
          <section className="panel">
            <h2>{t.myJobs}</h2>
            {jobs.length === 0 ? <p className="empty">{t.emptyJobs}</p> : jobs.map((job) => (
              <article key={job.id} className="pipe-card">
                <strong><Link href={`/jobs/${job.id}`}>{job.title}</Link></strong>
                <p className="meta">{job.status} · {job.applicants} {t.applications.toLowerCase()}</p>
                <button type="button" className="btn btn-ghost" onClick={() => setJobStatus(job.id, job.status === "open" ? "closed" : "open")}>
                  {job.status === "open" ? t.closeJob : t.reopenJob}
                </button>
              </article>
            ))}
          </section>
          <section className="panel">
            <h2>{t.applications}</h2>
            {applications.length === 0 ? <p className="empty">{t.emptyApps}</p> : applications.map((app) => (
              <article key={app.id} className="pipe-card">
                <strong>{app.worker_name}</strong>
                <p className="meta">{app.title} · {app.status}</p>
                <div className="row-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setAppStatus(app.id, "reviewed")}>{t.markReviewed}</button>
                  <button type="button" className="btn btn-forest" onClick={() => setAppStatus(app.id, "accepted")}>{t.accept}</button>
                  <button type="button" className="btn btn-coral" onClick={() => setAppStatus(app.id, "declined")}>{t.decline}</button>
                </div>
              </article>
            ))}
            <h2>{t.favourites}</h2>
            {favourites.length === 0 ? <p className="empty">{t.emptyFavs}</p> : favourites.map((worker) => (
              <p key={worker.id}><Link href={`/workers/${worker.id}`}>{worker.name}</Link></p>
            ))}
          </section>
        </div>
      ) : (
        <div className="dash-grid">
          <section className="panel">
            <h2>{t.recommendedJobs}</h2>
            {recommended.length === 0 ? <p className="empty">{t.noJobs}</p> : recommended.map((job) => (
              <article key={job.id} className="pipe-card">
                <strong><Link href={`/jobs/${job.id}`}>{job.title}</Link></strong>
                <p className="meta">{job.matchPercent}% {t.matchPercent} · {job.city}, {job.province}{job.distanceKm != null ? ` · ${t.kmAway.replace("{n}", job.distanceKm)}` : ""}</p>
                <div className="chip-row">
                  {(job.matchReasons || []).map((reason) => <span className="chip" key={reason}>{t[`reason${reason[0].toUpperCase()}${reason.slice(1)}`]}</span>)}
                </div>
              </article>
            ))}
          </section>
          <section className="panel">
            <h2>{t.applications}</h2>
            {applications.length === 0 ? <p className="empty">{t.emptyApps}</p> : applications.map((app) => (
              <article key={app.id} className="pipe-card">
                <strong><Link href={`/jobs/${app.job_id}`}>{app.title}</Link></strong>
                <p className="meta">{app.city}, {app.province} · {app.status}</p>
                {app.status !== "withdrawn" ? <button type="button" className="btn btn-ghost" onClick={() => setAppStatus(app.id, "withdrawn")}>{t.withdraw}</button> : null}
              </article>
            ))}
          </section>
          <section className="panel">
            <h2>{t.invitations}</h2>
            {invitations.length === 0 ? <p className="empty">{t.emptyInvites}</p> : invitations.map((invite) => (
              <article key={invite.id} className="pipe-card">
                <strong>{invite.family_name}</strong>
                <p>{invite.message}</p>
                <p className="meta">{invite.status}</p>
                {invite.status === "pending" ? (
                  <div className="row-actions">
                    <button type="button" className="btn btn-forest" onClick={() => setInvite(invite.id, "accepted")}>{t.accept}</button>
                    <button type="button" className="btn btn-ghost" onClick={() => setInvite(invite.id, "declined")}>{t.decline}</button>
                  </div>
                ) : null}
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
