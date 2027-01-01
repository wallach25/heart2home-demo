"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "../../../components/Providers.jsx";
import { LanguagePicker } from "../../../components/LanguagePicker.jsx";
import { SkillPicker } from "../../../components/SkillPicker.jsx";
import { CERTS, CLEANING, DAYS, GRADES, JOB_TYPES, SKILLS, SUBJECTS, TIMES } from "../../../lib/catalog.js";
import { CATEGORIES, PROVINCES } from "../../../lib/copy.js";

export default function NewJobPage() {
  const { t, lang, api, user } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({
    category: "caregiver",
    title: "",
    city: "",
    province: "ON",
    postalCode: "",
    schedule: "",
    hoursPerWeek: 10,
    employmentType: "part-time",
    liveArrangement: "live-out",
    payMin: 22,
    payMax: 28,
    languages: ["EN"],
    requirements: "",
    description: "",
    skills: [],
    certTags: [],
    days: [],
    times: [],
    startDate: "",
    tutorSubject: "",
    tutorGrade: "",
    cleaningType: "",
    petsOk: false,
    nonSmoker: false,
    needsLicence: false,
    needsCar: false,
    specialNeeds: false,
    dementia: false,
  });
  const [error, setError] = useState("");

  if (user && user.role !== "family") {
    return <div className="wrap page-head"><p>{t.familyDash}</p></div>;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await api("jobs", { method: "POST", body: { ...form, urgent: form.employmentType === "urgent" } });
      router.push(`/jobs/${data.job.id}`);
    } catch (err) {
      setError(err.data?.error || "error");
      if (err.status === 401) router.push("/login");
    }
  }

  return (
    <div className="wrap">
      <form className="panel auth-card" onSubmit={submit}>
        <h1>{t.postJob}</h1>
        <div className="field"><label>{t.category}</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, skills: [] })}>
            {CATEGORIES.map((key) => <option key={key} value={key}>{t[key]}</option>)}
          </select>
        </div>
        <div className="field"><label>{t.title}</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
        <div className="field"><label>{t.city}</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
        <div className="field"><label>{t.province}</label>
          <select value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
            {PROVINCES.map((code) => <option key={code}>{code}</option>)}
          </select>
        </div>
        <div className="field"><label>{t.postalCode}</label><input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} /></div>
        <div className="field"><label>{t.skills}</label><SkillPicker t={t} options={SKILLS[form.category]} value={form.skills} onChange={(skills) => setForm({ ...form, skills })} /></div>
        {form.category === "tutor" ? (
          <>
            <div className="field"><label>{t.tutorSubject}</label>
              <select value={form.tutorSubject} onChange={(e) => setForm({ ...form, tutorSubject: e.target.value })}>
                <option value="">{t.tutorSubject}</option>
                {SUBJECTS.map((key) => <option key={key} value={key}>{t[key]}</option>)}
              </select>
            </div>
            <div className="field"><label>{t.tutorGrade}</label>
              <select value={form.tutorGrade} onChange={(e) => setForm({ ...form, tutorGrade: e.target.value })}>
                <option value="">{t.tutorGrade}</option>
                {GRADES.map((key) => <option key={key} value={key}>{t[key]}</option>)}
              </select>
            </div>
          </>
        ) : null}
        {form.category === "housekeeper" ? (
          <div className="field"><label>{t.cleaningType}</label>
            <select value={form.cleaningType} onChange={(e) => setForm({ ...form, cleaningType: e.target.value })}>
              <option value="">{t.cleaningType}</option>
              {CLEANING.map((key) => <option key={key} value={key}>{t[key]}</option>)}
            </select>
          </div>
        ) : null}
        <div className="field"><label>{t.certTags}</label><SkillPicker t={t} options={CERTS} value={form.certTags} onChange={(certTags) => setForm({ ...form, certTags })} /></div>
        <div className="field"><label>{t.days}</label><SkillPicker t={t} options={DAYS} value={form.days} onChange={(days) => setForm({ ...form, days })} /></div>
        <div className="field"><label>{t.times}</label><SkillPicker t={t} options={TIMES} value={form.times} onChange={(times) => setForm({ ...form, times })} /></div>
        <div className="field"><label>{t.startDate}</label><input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
        <div className="field"><label>{t.schedule}</label><input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} /></div>
        <div className="field"><label>{t.hours}</label><input type="number" value={form.hoursPerWeek} onChange={(e) => setForm({ ...form, hoursPerWeek: e.target.value })} /></div>
        <div className="field"><label>{t.jobType}</label>
          <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })}>
            {JOB_TYPES.map((key) => <option key={key} value={key}>{key === "one-time" ? t.oneTime : key === "part-time" ? t.partTime : key === "full-time" ? t.fullTime : t.urgent}</option>)}
          </select>
        </div>
        <div className="field"><label>{t.live}</label>
          <select value={form.liveArrangement} onChange={(e) => setForm({ ...form, liveArrangement: e.target.value })}>
            <option value="live-out">{t.liveout}</option>
            <option value="live-in">{t.livein}</option>
            <option value="either">{t.either}</option>
          </select>
        </div>
        <div className="field"><label>{t.payMin}</label><input type="number" value={form.payMin} onChange={(e) => setForm({ ...form, payMin: e.target.value })} /></div>
        <div className="field"><label>{t.payMax}</label><input type="number" value={form.payMax} onChange={(e) => setForm({ ...form, payMax: e.target.value })} /></div>
        <div className="field"><label>{t.languages}</label><LanguagePicker t={t} lang={lang} value={form.languages} onChange={(languages) => setForm({ ...form, languages })} /></div>
        <label className="check"><input type="checkbox" checked={form.petsOk} onChange={(e) => setForm({ ...form, petsOk: e.target.checked })} /> {t.petsOk}</label>
        <label className="check"><input type="checkbox" checked={form.nonSmoker} onChange={(e) => setForm({ ...form, nonSmoker: e.target.checked })} /> {t.nonSmoker}</label>
        <label className="check"><input type="checkbox" checked={form.needsLicence} onChange={(e) => setForm({ ...form, needsLicence: e.target.checked })} /> {t.licence}</label>
        <label className="check"><input type="checkbox" checked={form.needsCar} onChange={(e) => setForm({ ...form, needsCar: e.target.checked })} /> {t.car}</label>
        <label className="check"><input type="checkbox" checked={form.specialNeeds} onChange={(e) => setForm({ ...form, specialNeeds: e.target.checked })} /> {t.specialNeeds}</label>
        <label className="check"><input type="checkbox" checked={form.dementia} onChange={(e) => setForm({ ...form, dementia: e.target.checked })} /> {t.dementia}</label>
        <div className="field"><label>{t.requirements}</label><textarea rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} /></div>
        <div className="field"><label>{t.description}</label><textarea rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn btn-coral btn-wide" type="submit">{t.publish}</button>
      </form>
    </div>
  );
}
