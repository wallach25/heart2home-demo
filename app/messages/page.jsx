"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { ReportBlock } from "../../components/ReportBlock.jsx";

function MessagesInner() {
  const { t, api, user } = useApp();
  const params = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(params.get("c") || "");
  const [messages, setMessages] = useState([]);
  const [otherId, setOtherId] = useState("");
  const [body, setBody] = useState("");
  const [blocked, setBlocked] = useState("");

  async function loadList() {
    const data = await api("conversations");
    setConversations(data.conversations);
    if (!active && data.conversations[0]) setActive(data.conversations[0].id);
  }

  async function loadThread(id) {
    if (!id) return;
    try {
      const data = await api(`conversations/${id}`);
      setMessages(data.messages);
      setOtherId(data.conversation.other_id || "");
      setBlocked("");
    } catch (err) {
      setMessages([]);
      setBlocked(err.data?.error === "blocked" ? t.blocked : "");
    }
  }

  useEffect(() => { if (user) loadList().catch(() => undefined); }, [user]);
  useEffect(() => { loadThread(active).catch(() => undefined); }, [active]);

  if (!user) return <div className="wrap page-head"><p>{t.login}</p></div>;

  async function send(event) {
    event.preventDefault();
    if (!body.trim() || !active) return;
    await api(`conversations/${active}/messages`, { method: "POST", body: { body } });
    setBody("");
    await loadThread(active);
    await loadList();
  }

  return (
    <div className="wrap section">
      <div className="page-head"><h1>{t.messages}</h1></div>
      <div className="dash-grid">
        <section className="panel">
          {conversations.length === 0 ? <p className="empty">{t.emptyMessages}</p> : conversations.map((item) => (
            <button type="button" key={item.id} className={`job-card ${active === item.id ? "selected" : ""}`} onClick={() => setActive(item.id)}>
              <strong>{item.other_name}</strong>
              <p className="meta">{item.last_body}</p>
            </button>
          ))}
        </section>
        <section className="panel">
          {blocked ? <p className="notice">{blocked}</p> : null}
          {active ? <ReportBlock targetType="message" targetId={active} targetUserId={otherId} /> : null}
          <p className="notice">{t.contactPrivate}</p>
          {messages.map((message) => (
            <div key={message.id} className={`bubble ${message.sender_id === user.id ? "mine" : "theirs"}`}>{message.body}</div>
          ))}
          {blocked ? null : (
            <form className="msg-form" onSubmit={send}>
              <input value={body} onChange={(e) => setBody(e.target.value)} placeholder={t.typeMessage} />
              <button className="btn btn-forest" type="submit">{t.send}</button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return <Suspense fallback={<div className="wrap page-head"><p>…</p></div>}><MessagesInner /></Suspense>;
}
