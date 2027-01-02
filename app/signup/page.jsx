"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";

export default function SignupPage() {
  const { t, api, setUser } = useApp();
  const router = useRouter();
  const [role, setRole] = useState("family");
  const [form, setForm] = useState({ displayName: "", email: "", password: "", consent: false });
  const [error, setError] = useState("");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("role");
    if (requested === "worker" || requested === "family") setRole(requested);
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await api("auth/signup", { method: "POST", body: { ...form, role } });
      setUser(data.user);
      router.push("/profile");
    } catch (err) {
      setError(err.data?.error || "error");
    }
  }

  return (
    <div className="wrap">
      <form className="panel auth-card" onSubmit={submit}>
        <h1>{t.signupTitle}</h1>
        <p className="lead">{t.signupSub}</p>
        <div className="tabs">
          <button type="button" className={`btn ${role === "family" ? "btn-forest" : "btn-ghost"}`} onClick={() => setRole("family")}>{t.familyRole}</button>
          <button type="button" className={`btn ${role === "worker" ? "btn-forest" : "btn-ghost"}`} onClick={() => setRole("worker")}>{t.workerRole}</button>
        </div>
        <div className="field"><label>{t.fullName}</label><input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required /></div>
        <div className="field"><label>{t.email}</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        <div className="field"><label>{t.password}</label><input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
        <label className="check"><input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} /> {t.consent}</label>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn btn-forest btn-wide" type="submit">{t.createAccount}</button>
        <p>{t.haveAccount} <Link href="/login">{t.login}</Link></p>
      </form>
    </div>
  );
}
