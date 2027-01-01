"use client";

import { useState } from "react";
import { useApp } from "../../components/Providers.jsx";

export default function AdminPage() {
  const { t, api } = useApp();
  const [password, setPassword] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const overview = await api("admin/overview");
    setData(overview);
  }

  async function login(event) {
    event.preventDefault();
    setError("");
    try {
      await api("admin/login", { method: "POST", body: { password } });
      await load();
    } catch {
      setError("invalid_admin");
    }
  }

  if (!data) {
    return (
      <div className="wrap">
        <form className="panel auth-card" onSubmit={login}>
          <h1>{t.adminTitle}</h1>
          <p className="lead">{t.adminHelp}</p>
          <div className="field"><label>{t.adminPassword}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error ? <p className="error">{error}</p> : null}
          <button className="btn btn-forest" type="submit">{t.login}</button>
        </form>
      </div>
    );
  }

  return (
    <div className="wrap section">
      <h1>{t.adminTitle}</h1>
      <h2>{t.moderationQueue}</h2>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Type</th><th>Reason</th><th>Target</th><th>Status</th><th>Note</th><th></th></tr></thead>
        <tbody>
          {(data.reports || []).map((report) => (
            <tr key={report.id}>
              <td>{report.target_type}</td>
              <td>{report.reason}</td>
              <td>{report.target_name || report.target_id}</td>
              <td>{report.status}</td>
              <td>{report.note}</td>
              <td>
                {report.status === "open" ? (
                  <div className="row-actions">
                    <button type="button" className="btn btn-ghost" onClick={async () => { await api("admin/reports", { method: "PATCH", body: { id: report.id, action: "dismiss" } }); await load(); }}>{t.dismiss}</button>
                    <button type="button" className="btn btn-ghost" onClick={async () => { await api("admin/reports", { method: "PATCH", body: { id: report.id, action: "hide" } }); await load(); }}>{t.hideContent}</button>
                    <button type="button" className="btn btn-coral" onClick={async () => { await api("admin/reports", { method: "PATCH", body: { id: report.id, action: "suspend" } }); await load(); }}>{t.suspend}</button>
                  </div>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <h2>{t.profile}</h2>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {data.users.map((user) => (
            <tr key={user.id}>
              <td>{user.display_name}</td><td>{user.email}</td><td>{user.role}</td><td>{user.status}</td>
              <td>
                <button type="button" className="btn btn-ghost" onClick={async () => {
                  await api("admin/users", { method: "PATCH", body: { id: user.id, status: user.status === "active" ? "suspended" : "active" } });
                  await load();
                }}>{user.status === "active" ? t.suspend : t.restore}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <h2>{t.navJobs}</h2>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Title</th><th>City</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {data.jobs.map((job) => (
            <tr key={job.id}>
              <td>{job.title}</td><td>{job.city}</td><td>{job.status}</td>
              <td>
                <button type="button" className="btn btn-ghost" onClick={async () => {
                  await api("admin/jobs", { method: "PATCH", body: { id: job.id, status: job.status === "hidden" ? "open" : "hidden" } });
                  await load();
                }}>{job.status === "hidden" ? t.unhide : t.hide}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <h2>{t.navFind}</h2>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Name</th><th>City</th><th>Hidden</th><th></th></tr></thead>
        <tbody>
          {data.workers.map((worker) => (
            <tr key={worker.user_id}>
              <td>{worker.display_name}</td><td>{worker.city}</td><td>{String(worker.hidden)}</td>
              <td>
                <button type="button" className="btn btn-ghost" onClick={async () => {
                  await api("admin/workers", { method: "PATCH", body: { id: worker.user_id, hidden: !worker.hidden } });
                  await load();
                }}>{worker.hidden ? t.unhide : t.hide}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}
