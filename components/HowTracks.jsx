"use client";

import Link from "next/link";
import { howSteps } from "../lib/copy.js";
import { useApp } from "./Providers.jsx";

function Track({ title, intro, steps, href, cta, tone }) {
  return (
    <article className="how-track">
      <h3>{title}</h3>
      <p className="lead">{intro}</p>
      <ol className="how-steps">
        {steps.map(([stepTitle, body], index) => (
          <li key={stepTitle}>
            <span className="how-num">{index + 1}</span>
            <div>
              <strong>{stepTitle}</strong>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link className={`btn ${tone}`} href={href}>{cta}</Link>
    </article>
  );
}

export function HowTracks() {
  const { t, lang } = useApp();
  const steps = howSteps[lang];
  return (
    <section className="section how-section" id="how-it-works">
      <h2>{t.howTitle}</h2>
      <p className="lead">{t.howLead}</p>
      <div className="how-tracks">
        <Track
          title={t.howFamily}
          intro={t.howFamilyIntro}
          steps={steps.family}
          href="/signup?role=family"
          cta={t.howFamilyCta}
          tone="btn-forest"
        />
        <Track
          title={t.howWorker}
          intro={t.howWorkerIntro}
          steps={steps.worker}
          href="/signup?role=worker"
          cta={t.howWorkerCta}
          tone="btn-coral"
        />
      </div>
      <p className="notice how-trust">{t.howTrust}</p>
    </section>
  );
}
