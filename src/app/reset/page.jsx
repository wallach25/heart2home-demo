"use client";

import { useState } from "react";
import { useApp } from "../../components/Providers.jsx";

export default function ResetPage() {
  const { t, api } = useApp();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState("");
  const [message, setMessage] = useState("");

  async function requestCode(event) {
    event.preventDefault();
    const data = await api("auth/reset/request", { method: "POST", body: { email } });
    setShown(data.resetCode || "");
    setMessage(data.message || t.emailLater);
  }

  async function confirm(event) {
    event.preventDefault();
    await api("auth/reset/confirm", { method: "POST", body: { email, code, password } });
    setMessage(t.confirmReset);
  }

  return (
    <div className="wrap">
      <div className="panel auth-card">
        <h1>{t.resetTitle}</h1>
        <p className="lead">{t.resetHelp}</p>
        <form onSubmit={requestCode}>
          <div className="field"><label>{t.email}</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <button className="btn btn-forest" type="submit">{t.sendCode}</button>
        </form>
        {shown ? <p className="ok">{t.resetCode}: {shown}</p> : null}
        <form onSubmit={confirm}>
          <div className="field"><label>{t.resetCode}</label><input value={code} onChange={(e) => setCode(e.target.value)} /></div>
          <div className="field"><label>{t.newPassword}</label><input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <button className="btn btn-coral" type="submit">{t.confirmReset}</button>
        </form>
        {message ? <p className="notice">{message}</p> : null}
      </div>
    </div>
  );
}
