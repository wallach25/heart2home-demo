"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "../../../components/Providers.jsx";
import { ReportBlock } from "../../../components/ReportBlock.jsx";
import { displayLanguage } from "../../../lib/languages.js";

export default function WorkerPage() {
  const { t, lang, api, user } = useApp();
  const { id } = useParams();
  const router = useRouter();
  const [worker, setWorker] = useState(null);
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    api(`workers/${id}`).then((data) => setWorker(data.worker)).catch(() => setWorker(null));
  }, [api, id]);

  if (!worker) return <div className="wrap page-head"><p className="empty">{t.notFound}</p></div>;

  async function invite() {
    if (!user) return router.push("/login");
    const data = await api("invitations", { method: "POST", body: { workerId: worker.id, message } });
    router.push(`/messages?c=${data.conversationId}`);
  }

  async function save() {
    if (!user) return router.push("/login");
    if (worker.saved) await api(`favorites?workerId=${worker.id}`, { method: "DELETE" });
    else await api("favorites", { method: "POST", body: { workerId: worker.id } });
    const data = await api(`workers/${id}`);
    setWorker(data.worker);
  }

  return (
    <div className="wrap section">
      <article className="panel">
        <img className="drawer-photo" src={worker.photo || "/photos/heroCare.jpg"} alt="" />
        <h1>{worker.name}</h1>
        <p className="meta">{worker.city}, {worker.province} · {worker.serviceArea}</p>
        <p>{worker.bio}</p>
        <div className="chip-row">
          {(worker.categories || []).map((key) => <span className="chip" key={key}>{t[key]}</span>)}
          {(worker.languages || []).map((key) => <span className="chip" key={key}>{displayLanguage(key, lang)}</span>)}
        </div>
        <p><strong>{t.experience}:</strong> {worker.experienceYears}</p>
        <p><strong>{t.certifications}:</strong> {worker.certifications}</p>
        <p><strong>{t.rateMin}:</strong> ${worker.rateMin}–${worker.rateMax}{t.perHour}</p>
        <div className="chip-row">
          {(worker.skills || []).map((key) => <span className="chip" key={key}>{t[key] || key}</span>)}
          {(worker.certTags || []).map((key) => <span className="chip" key={key}>{t[key] || key}</span>)}
        </div>
        <p className="notice">{t.contactPrivate}</p>
        <ReportBlock targetType="profile" targetId={worker.id} targetUserId={worker.id} />
        {user?.role === "family" ? (
          <div className="stack">
            <div className="field">
              <label>{t.invite}</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} />
            </div>
            <div className="row-actions">
              <button type="button" className="btn btn-coral" onClick={invite}>{t.invite}</button>
              <button type="button" className="btn btn-ghost" onClick={save}>{worker.saved ? t.saved : t.save}</button>
            </div>
            {note ? <p className="ok">{note}</p> : null}
          </div>
        ) : (
          <p><Link href="/login">{t.login}</Link></p>
        )}
      </article>
    </div>
  );
}
