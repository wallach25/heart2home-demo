"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "../../components/Providers.jsx";

export default function LoginPage() {
  const { t, api, setUser } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await api("auth/login", { method: "POST", body: { email, password } });
      setUser(data.user);
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") ? next : "/dashboard");
    } catch {
      setError("invalid_login");
    }
  }

  return (
    <div className="wrap">
      <form className="panel auth-card" onSubmit={submit}>
        <h1>{t.loginTitle}</h1>
        <p className="lead">{t.loginSub}</p>
        <p className="notice">{t.demoHint}</p>
        <div className="field"><label>{t.email}</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="field"><label>{t.password}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn btn-forest btn-wide" type="submit">{t.login}</button>
        <p><Link href="/reset">{t.forgot}</Link></p>
        <p>{t.needAccount} <Link href="/signup">{t.signup}</Link></p>
      </form>
    </div>
  );
}
