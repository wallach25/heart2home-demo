"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "../../components/Providers.jsx";
import { pricing } from "../../lib/pricing.js";

function priceLabel(plan, lang, t) {
  if (plan.billedCad === 0) return lang === "fr" ? "0 $" : "$0";
  if (plan.period === "quarter") {
    return lang === "fr" ? `${plan.billedCad} $` : `$${plan.billedCad}`;
  }
  return lang === "fr" ? `${plan.monthlyCad} $` : `$${plan.monthlyCad}`;
}

export default function PricingPage() {
  const { t, lang } = useApp();
  const [track, setTrack] = useState("families");
  const plans = pricing[track];
  const role = track === "families" ? "family" : "worker";

  return (
    <div className="wrap section">
      <div className="page-head">
        <h1>{t.pricingTitle}</h1>
        <p className="lead">{t.pricingSub}</p>
      </div>
      <div className="tabs" role="tablist" aria-label={t.navPricing}>
        <button type="button" className={`btn ${track === "families" ? "btn-forest" : "btn-ghost"}`} onClick={() => setTrack("families")}>{t.pricingFamilies}</button>
        <button type="button" className={`btn ${track === "workers" ? "btn-forest" : "btn-ghost"}`} onClick={() => setTrack("workers")}>{t.pricingWorkers}</button>
      </div>
      <div className={`pricing-grid ${plans.length === 3 ? "three" : ""}`}>
        {plans.map((plan) => (
          <article className={`price-card ${plan.popular ? "popular" : ""}`} key={plan.id}>
            {plan.popular ? <span className="popular-badge">{t.mostPopular}</span> : null}
            <h2>{plan.name[lang]}</h2>
            <p className="price-amount">
              {priceLabel(plan, lang, t)}
              <span>{plan.period === "quarter" ? ` ${t.billedQuarter}` : t.perMonth}</span>
            </p>
            {plan.period === "quarter" ? (
              <p className="meta">{lang === "fr" ? `${plan.monthlyCad} $ / mois` : `$${plan.monthlyCad}/month`}</p>
            ) : null}
            <ul className="price-features">
              {plan.features[lang].map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <Link className={`btn ${plan.popular ? "btn-coral" : "btn-forest"} btn-wide`} href={`/signup?role=${role}`}>{t.startFree}</Link>
            <p className="meta payments-soon">{t.paymentsSoon}</p>
          </article>
        ))}
      </div>
      <p className="notice">{t.pricingNote}</p>
    </div>
  );
}
