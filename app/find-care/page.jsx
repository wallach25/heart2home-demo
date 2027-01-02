"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { SkillPicker } from "../../components/SkillPicker.jsx";
import { DAYS, JOB_TYPES, SKILLS, TIMES } from "../../lib/catalog.js";
import { LanguagePicker } from "../../components/LanguagePicker.jsx";
import { CATEGORIES, PROVINCES } from "../../lib/copy.js";

const STEPS = ["category", "needs", "schedule", "location", "language", "budget"];

function FindCareInner() {
  const { t, lang, api, user } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [matches, setMatches] = useState(null);
  const [form, setForm] = useState({
    category: "caregiver",
    skills: [],
    liveArrangement: "live-out",
    employmentType: "part-time",
    days: [],
    times: [],
    startDate: "",
    city: "",
    province: "QC",
    postalCode: "",
    languages: ["FR"],
    payMin: 22,
    payMax: 28,
    description: "",
  });

  useEffect(() => {
    const saved = sessionStorage.getItem("h2h-quiz");
    if (saved) {
      try { setForm(JSON.parse(saved)); } catch { /* ignore broken draft */ }
    }
    const jobId = params.get("job");
    if (jobId && user?.role === "family") {
      api(`jobs/${jobId}/matches`).then(setMatches).catch(() => undefined);
    }
  }, [api, params, user]);

  function update(patch) {
    const next = { ...form, ...patch };
    setForm(next);
    sessionStorage.setItem("h2h-quiz", JSON.stringify(next));
  }

  async function finish() {
    setError("");
    if (!user) {
      sessionStorage.setItem("h2h-quiz", JSON.stringify(form));
      router.push("/login?next=/find-care");
      return;
    }
    if (user.role !== "family") {
      setError(t.loginToMatch);
      return;
    }
    const title = `${t[form.category]} — ${form.city || form.postalCode}`;
    try {
      const data = await api("jobs", {
        method: "POST",
        body: {
          ...form,
          title,
          schedule: [...form.days.map((day) => t[day]), ...form.times.map((time) => t[time])].join(", "),
          hoursPerWeek: form.employmentType === "full-time" ? 35 : form.employmentType === "one-time" ? 4 : 12,
          requirements: form.skills.map((skill) => t[skill]).join(", "),
          description: form.description || t.quizSub,
          urgent: form.employmentType === "urgent",
        },
      });
      const ranked = await api(`jobs/${data.job.id}/matches`);
      setMatches(ranked);
      sessionStorage.removeItem("h2h-quiz");
    } catch (err) {
      setError(err.data?.error || "error");
    }
  }

  if (matches) {
    return (
      <div className="wrap section">
        <div className="page-head">
          <h1>{t.matchResults}</h1>
          <p className="lead">{matches.job.title}</p>
        </div>
        <div className="card-grid">
          {matches.workers.map((worker) => (
            <article className="provider-card" key={worker.id}>
              <div className="body">
                <p className="match-pill">{worker.matchPercent}% {t.matchPercent}</p>
                <h3>{worker.name}</h3>
                <p className="meta">{worker.city}, {worker.province}{worker.distanceKm != null ? ` · ${t.kmAway.replace("{n}", worker.distanceKm)}` : ""}</p>
                <p><strong>{t.matchReasons}</strong></p>
                <div className="chip-row">
                  {(worker.matchReasons || []).map((reason) => <span className="chip" key={reason}>{t[`reason${reason[0].toUpperCase()}${reason.slice(1)}`]}</span>)}
                </div>
                <p className="rate">${worker.rateMin}–${worker.rateMax}{t.perHour}</p>
                <Link className="btn btn-forest" href={`/workers/${worker.id}`}>{t.viewProfile}</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  const current = STEPS[step];
  return (
    <div className="wrap">
      <form className="panel auth-card quiz" onSubmit={(event) => { event.preventDefault(); if (step < STEPS.length - 1) setStep(step + 1); else finish(); }}>
        <h1>{t.quizTitle}</h1>
        <p className="lead">{t.quizSub}</p>
        <p className="meta">{step + 1} / {STEPS.length}</p>
        <div className="progress"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>

        {current === "category" ? (
          <div className="field"><label>{t.category}</label>
            <div className="chip-row">
              {CATEGORIES.map((key) => (
                <button type="button" key={key} className={`pill ${form.category === key ? "on" : ""}`} onClick={() => update({ category: key, skills: [] })}>{t[key]}</button>
              ))}
            </div>
          </div>
        ) : null}

        {current === "needs" ? (
          <div className="field"><label>{t.quizNeeds}</label>
            <SkillPicker t={t} options={SKILLS[form.category]} value={form.skills} onChange={(skills) => update({ skills })} />
          </div>
        ) : null}

        {current === "schedule" ? (
          <>
            <div className="field"><label>{t.quizSchedule}</label>
              <select value={form.liveArrangement} onChange={(e) => update({ liveArrangement: e.target.value })}>
                <option value="live-out">{t.liveout}</option>
                <option value="live-in">{t.livein}</option>
              </select>
            </div>
            <div className="field"><label>{t.jobType}</label>
              <select value={form.employmentType} onChange={(e) => update({ employmentType: e.target.value })}>
                {JOB_TYPES.map((key) => <option key={key} value={key}>{key === "one-time" ? t.oneTime : key === "part-time" ? t.partTime : key === "full-time" ? t.fullTime : t.urgent}</option>)}
              </select>
            </div>
            <div className="field"><label>{t.days}</label><SkillPicker t={t} options={DAYS} value={form.days} onChange={(days) => update({ days })} /></div>
            <div className="field"><label>{t.times}</label><SkillPicker t={t} options={TIMES} value={form.times} onChange={(times) => update({ times })} /></div>
            <div className="field"><label>{t.startDate}</label><input type="date" value={form.startDate} onChange={(e) => update({ startDate: e.target.value })} /></div>
          </>
        ) : null}

        {current === "location" ? (
          <>
            <div className="field"><label>{t.quizLocation}</label><input value={form.city} onChange={(e) => update({ city: e.target.value })} placeholder={t.city} required /></div>
            <div className="field"><label>{t.province}</label>
              <select value={form.province} onChange={(e) => update({ province: e.target.value })}>
                {PROVINCES.map((code) => <option key={code}>{code}</option>)}
              </select>
            </div>
            <div className="field"><label>{t.postalCode}</label><input value={form.postalCode} onChange={(e) => update({ postalCode: e.target.value })} placeholder="H2X 1Y4" required /></div>
          </>
        ) : null}

        {current === "language" ? (
          <div className="field"><label>{t.quizLanguage}</label>
            <LanguagePicker t={t} lang={lang} value={form.languages} onChange={(languages) => update({ languages })} />
          </div>
        ) : null}

        {current === "budget" ? (
          <>
            <div className="field"><label>{t.payMin}</label><input type="number" value={form.payMin} onChange={(e) => update({ payMin: e.target.value })} /></div>
            <div className="field"><label>{t.payMax}</label><input type="number" value={form.payMax} onChange={(e) => update({ payMax: e.target.value })} /></div>
            <div className="field"><label>{t.description}</label><textarea rows={3} value={form.description} onChange={(e) => update({ description: e.target.value })} /></div>
            {!user ? <p className="notice">{t.loginToMatch}</p> : null}
          </>
        ) : null}

        {error ? <p className="error">{error}</p> : null}
        <div className="row-actions">
          {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>{t.back}</button> : null}
          <button className="btn btn-coral" type="submit">{step < STEPS.length - 1 ? t.next : t.seeMatches}</button>
        </div>
      </form>
    </div>
  );
}

export default function FindCarePage() {
  return <Suspense fallback={<div className="wrap page-head"><p>…</p></div>}><FindCareInner /></Suspense>;
}
