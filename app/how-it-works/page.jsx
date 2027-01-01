"use client";

import { useApp } from "../../components/Providers.jsx";

export default function HowPage() {
  const { t } = useApp();
  return (
    <div className="wrap section">
      <div className="page-head">
        <h1>{t.howPageTitle}</h1>
        <p className="lead">{t.howTitle}</p>
      </div>
      <div className="how-grid">
        <article className="panel"><h2>{t.howFamily}</h2><p>{t.howFamily1}</p><p>{t.howFamily2}</p><p>{t.howFamily3}</p></article>
        <article className="panel"><h2>{t.howWorker}</h2><p>{t.howWorker1}</p><p>{t.howWorker2}</p><p>{t.howWorker3}</p></article>
        <article className="panel"><h2>{t.comingSoon}</h2><p>{t.paymentsNote}</p><p>{t.checksNote}</p></article>
      </div>
    </div>
  );
}
