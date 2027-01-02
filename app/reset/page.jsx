"use client";

import { useState } from "react";
import { useApp } from "../../components/Providers.jsx";

export default function ResetPage() {
  const { t, api } = useApp();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function requestReset(event) {
    event.preventDefault();
    await api("auth/reset/request", { method: "POST", body: { email } });
    setMessage(t.resetUnavailable);
  }

  return (
    <div className="wrap">
      <div className="panel auth-card">
        <h1>{t.resetTitle}</h1>
        <p className="lead">{t.resetHelp}</p>
        <p className="notice">{t.resetUnavailable}</p>
        <form onSubmit={requestReset}>
          <div className="field"><label>{t.email}</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <button className="btn btn-forest" type="submit">{t.sendCode}</button>
        </form>
        {message ? <p className="notice">{message}</p> : null}
      </div>
    </div>
  );
}
