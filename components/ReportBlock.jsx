"use client";

import { useState } from "react";
import { useApp } from "./Providers.jsx";

const REASONS = ["spam", "harassment", "fake", "inappropriate", "scam", "other"];

export function ReportBlock({ targetType, targetId, targetUserId }) {
  const { t, api, user } = useApp();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  if (!user) return null;

  async function sendReport(event) {
    event.preventDefault();
    await api("reports", { method: "POST", body: { targetType, targetId, targetUserId, reason, note } });
    setMessage(t.reportSent);
    setOpen(false);
  }

  async function blockPerson() {
    if (!targetUserId) return;
    await api("blocks", { method: "POST", body: { userId: targetUserId } });
    setMessage(t.blocked);
  }

  return (
    <div className="trust-actions">
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>{t.report}</button>
      {targetUserId && targetUserId !== user.id ? (
        <button type="button" className="btn btn-ghost" onClick={blockPerson}>{t.block}</button>
      ) : null}
      {message ? <p className="ok">{message}</p> : null}
      {open ? (
        <div className="dialog-backdrop" role="presentation" onClick={() => setOpen(false)}>
          <form className="panel dialog" onClick={(event) => event.stopPropagation()} onSubmit={sendReport}>
            <h2>{t.reportTitle}</h2>
            <div className="field">
              <label>{t.reportReason}</label>
              <select value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((key) => <option key={key} value={key}>{t[`reason${key[0].toUpperCase()}${key.slice(1)}`]}</option>)}
              </select>
            </div>
            <div className="field">
              <label>{t.reportNote}</label>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <div className="row-actions">
              <button className="btn btn-coral" type="submit">{t.report}</button>
              <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>{t.back}</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
