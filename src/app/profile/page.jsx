"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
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
        about: profile.about || "",
      });
    } else {
      setForm({
        displayName: profile.display_name || "",
        categories: profile.categories || [],
        experienceYears: profile.experience_years || 0,
        certifications: profile.certifications || "",
        languages: (profile.languages || []).join(", "),
        rateMin: profile.rate_min || 0,
        rateMax: profile.rate_max || 0,
        availability: profile.availability || [],
        city: profile.city || "",
        province: profile.province || "ON",
        serviceArea: profile.service_area || "",
        bio: profile.bio || "",
        employmentTypes: profile.employment_types || [],
        liveArrangements: profile.live_arrangements || [],
        photo: profile.photo_path || "",
      });
    }
  }, [user]);

  if (!user) return <div className="wrap page-head"><p><a href="/login">{t.login}</a></p></div>;
  if (!form) return <div className="wrap page-head"><p>…</p></div>;

  function toggle(list, value) {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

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

  return (
    <div className="wrap">
      <form className="panel auth-card" onSubmit={save}>
        <h1>{t.profile}</h1>
        <div className="field"><label>{t.fullName}</label><input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} /></div>
        <div className="field"><label>{t.city}</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <div className="field"><label>{t.province}</label>
          <select value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
            {PROVINCES.map((code) => <option key={code}>{code}</option>)}
          </select>
        </div>
        {user.role === "family" ? (
          <div className="field"><label>{t.about}</label><textarea rows={4} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} /></div>
        ) : (
          <>
            <div className="field"><label>{t.categories}</label>
              <div className="chip-row">
                {CATEGORIES.map((key) => (
                  <button type="button" key={key} className={`pill ${form.categories.includes(key) ? "on" : ""}`} onClick={() => setForm({ ...form, categories: toggle(form.categories, key) })}>{t[key]}</button>
                ))}
              </div>
            </div>
            <div className="field"><label>{t.experience}</label><input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} /></div>
            <div className="field"><label>{t.certifications}</label><input value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} /></div>
            <div className="field"><label>{t.languages}</label><input value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} /></div>
            <div className="field"><label>{t.rateMin}</label><input type="number" value={form.rateMin} onChange={(e) => setForm({ ...form, rateMin: e.target.value })} /></div>
            <div className="field"><label>{t.rateMax}</label><input type="number" value={form.rateMax} onChange={(e) => setForm({ ...form, rateMax: e.target.value })} /></div>
            <div className="field"><label>{t.availability}</label>
              <div className="chip-row">
                {AVAILABILITY.map((key) => (
                  <button type="button" key={key} className={`pill ${form.availability.includes(key) ? "on" : ""}`} onClick={() => setForm({ ...form, availability: toggle(form.availability, key) })}>{t[key]}</button>
                ))}
              </div>
            </div>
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
