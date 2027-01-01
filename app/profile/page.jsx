"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { SkillPicker } from "../../components/SkillPicker.jsx";
import { workerProgress } from "../../lib/completeness.js";
import { CERTS, CLEANING, DAYS, GRADES, SKILLS, SUBJECTS } from "../../lib/catalog.js";
import { AVAILABILITY, CATEGORIES, PROVINCES } from "../../lib/copy.js";

export default function ProfilePage() {
  const { t, api, user, refresh } = useApp();
  const router = useRouter();
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    const profile = user.profile || {};
    if (user.role === "family") {
      setForm({
        displayName: profile.display_name || "",
        city: profile.city || "",
        province: profile.province || "ON",
        postalCode: profile.postal_fsa || "",
        about: profile.about || "",
      });
    } else {
      setForm({
        displayName: profile.display_name || "",
        categories: profile.categories || [],
        experienceYears: profile.experience_years || 0,
        certifications: profile.certifications || "",
        certTags: profile.cert_tags || [],
        languages: (profile.languages || []).join(", "),
        rateMin: profile.rate_min || 0,
        rateMax: profile.rate_max || 0,
        availability: profile.availability || [],
        city: profile.city || "",
        province: profile.province || "ON",
        postalCode: profile.postal_fsa || "",
        serviceArea: profile.service_area || "",
        bio: profile.bio || "",
        employmentTypes: profile.employment_types || [],
        liveArrangements: profile.live_arrangements || [],
        skills: profile.skills || [],
        days: profile.days || [],
        petsOk: Boolean(profile.pets_ok),
        nonSmoker: Boolean(profile.non_smoker),
        hasLicence: Boolean(profile.has_licence),
        hasCar: Boolean(profile.has_car),
        specialNeeds: Boolean(profile.special_needs),
        dementia: Boolean(profile.dementia),
        tutorSubjects: profile.tutor_subjects || [],
        tutorGrades: profile.tutor_grades || [],
        cleaningTypes: profile.cleaning_types || [],
        photo: profile.photo_path || "",
      });
    }
  }, [user]);

  if (!user) return <div className="wrap page-head"><p><a href="/login">{t.login}</a></p></div>;
  if (!form) return <div className="wrap page-head"><p>…</p></div>;

  const progress = user.role === "worker" ? workerProgress({
    categories: form.categories,
    city: form.city,
    service_area: form.serviceArea,
    postal_fsa: form.postalCode,
    rate_min: form.rateMin,
    languages: form.languages.split(",").map((item) => item.trim()).filter(Boolean),
    availability: form.availability,
    skills: form.skills,
    bio: form.bio,
  }) : null;

  async function save(event) {
    event.preventDefault();
    const body = user.role === "family" ? form : { ...form, languages: form.languages.split(",").map((item) => item.trim()).filter(Boolean) };
    await api("profile", { method: "PATCH", body });
    await refresh();
    setMessage(t.saveProfile);
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append("photo", file);
    const result = await api("photos", { method: "POST", body: data });
    setForm({ ...form, photo: result.photo });
    await refresh();
  }

  async function removeAccount() {
    await api("account", { method: "DELETE" });
    router.push("/");
  }

  const skillOptions = [...new Set((form.categories || []).flatMap((category) => SKILLS[category] || []))];

  return (
    <div className="wrap">
      <form className="panel auth-card" onSubmit={save}>
        <h1>{t.profile}</h1>
        {progress ? (
          <div className="progress-card">
            <strong>{t.completeProfile}</strong>
            <p className="meta">{t.profileProgress}: {progress.percent}%</p>
            <div className="progress"><span style={{ width: `${progress.percent}%` }} /></div>
            {!progress.complete ? <p className="notice">{t.completeProfileHelp}</p> : null}
          </div>
        ) : null}
        <p className="notice">{t.contactPrivate}</p>
        <div className="field"><label>{t.fullName}</label><input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} /></div>
        <div className="field"><label>{t.city}</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <div className="field"><label>{t.province}</label>
          <select value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
            {PROVINCES.map((code) => <option key={code}>{code}</option>)}
          </select>
        </div>
        <div className="field"><label>{t.postalCode}</label><input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} placeholder="H2X" /></div>
        {user.role === "family" ? (
          <div className="field"><label>{t.about}</label><textarea rows={4} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} /></div>
        ) : (
          <>
            <div className="field"><label>{t.categories}</label>
              <SkillPicker t={t} options={CATEGORIES} value={form.categories} onChange={(categories) => setForm({ ...form, categories })} />
            </div>
            <div className="field"><label>{t.experience}</label><input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} /></div>
            <div className="field"><label>{t.certifications}</label><input value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} /></div>
            <div className="field"><label>{t.certTags}</label><SkillPicker t={t} options={CERTS} value={form.certTags} onChange={(certTags) => setForm({ ...form, certTags })} /></div>
            <div className="field"><label>{t.languages}</label><input value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} /></div>
            <div className="field"><label>{t.rateMin}</label><input type="number" value={form.rateMin} onChange={(e) => setForm({ ...form, rateMin: e.target.value })} /></div>
            <div className="field"><label>{t.rateMax}</label><input type="number" value={form.rateMax} onChange={(e) => setForm({ ...form, rateMax: e.target.value })} /></div>
            <div className="field"><label>{t.availability}</label>
              <SkillPicker t={t} options={AVAILABILITY} value={form.availability} onChange={(availability) => setForm({ ...form, availability })} />
            </div>
            <div className="field"><label>{t.days}</label><SkillPicker t={t} options={DAYS} value={form.days} onChange={(days) => setForm({ ...form, days })} /></div>
            <div className="field"><label>{t.skills}</label><SkillPicker t={t} options={skillOptions} value={form.skills} onChange={(skills) => setForm({ ...form, skills })} /></div>
            {(form.categories || []).includes("tutor") ? (
              <>
                <div className="field"><label>{t.tutorSubject}</label><SkillPicker t={t} options={SUBJECTS} value={form.tutorSubjects} onChange={(tutorSubjects) => setForm({ ...form, tutorSubjects })} /></div>
                <div className="field"><label>{t.tutorGrade}</label><SkillPicker t={t} options={GRADES} value={form.tutorGrades} onChange={(tutorGrades) => setForm({ ...form, tutorGrades })} /></div>
              </>
            ) : null}
            {(form.categories || []).includes("housekeeper") ? (
              <div className="field"><label>{t.cleaningType}</label><SkillPicker t={t} options={CLEANING} value={form.cleaningTypes} onChange={(cleaningTypes) => setForm({ ...form, cleaningTypes })} /></div>
            ) : null}
            <label className="check"><input type="checkbox" checked={form.petsOk} onChange={(e) => setForm({ ...form, petsOk: e.target.checked })} /> {t.petsOk}</label>
            <label className="check"><input type="checkbox" checked={form.nonSmoker} onChange={(e) => setForm({ ...form, nonSmoker: e.target.checked })} /> {t.nonSmoker}</label>
            <label className="check"><input type="checkbox" checked={form.hasLicence} onChange={(e) => setForm({ ...form, hasLicence: e.target.checked })} /> {t.licence}</label>
            <label className="check"><input type="checkbox" checked={form.hasCar} onChange={(e) => setForm({ ...form, hasCar: e.target.checked })} /> {t.car}</label>
            <label className="check"><input type="checkbox" checked={form.specialNeeds} onChange={(e) => setForm({ ...form, specialNeeds: e.target.checked })} /> {t.specialNeeds}</label>
            <label className="check"><input type="checkbox" checked={form.dementia} onChange={(e) => setForm({ ...form, dementia: e.target.checked })} /> {t.dementia}</label>
            <div className="field"><label>{t.serviceArea}</label><input value={form.serviceArea} onChange={(e) => setForm({ ...form, serviceArea: e.target.value })} /></div>
            <div className="field"><label>{t.bio}</label><textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
            <div className="field"><label>{t.photo}</label>
              {form.photo ? <img className="photo-preview" src={form.photo} alt="" /> : null}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
            </div>
          </>
        )}
        {message ? <p className="ok">{message}</p> : null}
        <button className="btn btn-forest btn-wide" type="submit">{t.saveProfile}</button>
      </form>
      <p className="wrap"><button type="button" className="btn btn-ghost" onClick={removeAccount}>{t.deleteAccount}</button></p>
    </div>
  );
}
