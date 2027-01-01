"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "../../../components/Providers.jsx";
import { CATEGORIES, LANGUAGES, PROVINCES } from "../../../lib/copy.js";

export default function NewJobPage() {
  const { t, api, user } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({
    category: "caregiver",
    title: "",
    city: "",
    province: "ON",
    schedule: "",
    hoursPerWeek: 10,
    employmentType: "part-time",
    liveArrangement: "live-out",
    payMin: 22,
    payMax: 28,
    languages: "EN",
    requirements: "",
    description: "",
  });
  const [error, setError] = useState("");

  if (user && user.role !== "family") {
    return <div className="wrap page-head"><p>{t.familyDash}</p></div>;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await api("jobs", {
        method: "POST",
        body: { ...form, languages: form.languages.split(",").map((item) => item.trim()).filter(Boolean) },
      });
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
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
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
        <div className="field"><label>{t.schedule}</label><input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} /></div>
        <div className="field"><label>{t.hours}</label><input type="number" value={form.hoursPerWeek} onChange={(e) => setForm({ ...form, hoursPerWeek: e.target.value })} /></div>
        <div className="field"><label>{t.employment}</label>
          <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })}>
            <option value="part-time">{t.partTime}</option>
            <option value="full-time">{t.fullTime}</option>
            <option value="either">{t.either}</option>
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
        <div className="field"><label>{t.languages}</label><input value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} placeholder={LANGUAGES.join(", ")} /></div>
        <div className="field"><label>{t.requirements}</label><textarea rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} /></div>
        <div className="field"><label>{t.description}</label><textarea rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn btn-coral btn-wide" type="submit">{t.publish}</button>
      </form>
    </div>
  );
}
