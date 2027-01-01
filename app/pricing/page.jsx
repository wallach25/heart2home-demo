"use client";

import { useApp } from "../../components/Providers.jsx";

export default function PricingPage() {
  const { t } = useApp();
  return (
    <div className="wrap section">
      <div className="page-head">
        <h1>{t.pricingTitle}</h1>
        <p className="lead">{t.pricingSub}</p>
      </div>
      <div className="price-grid">
        <article className="price-card"><h2>{t.freePlan}</h2><p>{t.freePlanText}</p></article>
        <article className="price-card"><h2>{t.paidPlan}</h2><p className="badge">{t.comingSoon}</p><p>{t.paidPlanText}</p><p>{t.paymentsNote}</p></article>
      </div>
    </div>
  );
}
