"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "../components/Providers.jsx";
import { HowTracks } from "../components/HowTracks.jsx";

const SERVICES = [
  ["caregiver", "/photos/heroCare.jpg"],
  ["childcare", "/photos/serviceChildcare.jpg"],
  ["housekeeper", "/photos/serviceHouse.jpg"],
  ["tutor", "/photos/serviceTutor.jpg"],
];

export default function HomePage() {
  const { t, api } = useApp();
  const [stats, setStats] = useState({ workers: 0, jobs: 0 });
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    api("stats").then(setStats).catch(() => undefined);
  }, [api]);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroSub}</p>
          <div className="hero-ctas">
            <Link className="btn btn-forest" href="/jobs">{t.browseJobsCta}</Link>
            <Link className="btn btn-coral" href="/find">{t.findCareCta}</Link>
          </div>
        </div>
        <div className="hero-photo">
          <img src="/photos/heroCare.jpg" alt="" />
        </div>
      </section>

      <section className="trust">
        <article>
          <div className="icon-bubble">✓</div>
          <div>
            <strong>{t.trustVerified}</strong>
            <span>{t.trustVerifiedSub}</span>
          </div>
        </article>
        <article>
          <div className="icon-bubble">⌂</div>
          <div>
            <strong>{t.trustCoverage}</strong>
            <span>{t.trustCoverageSub}</span>
          </div>
        </article>
        <article className="trust-privacy">
          <div className="icon-bubble">🔒</div>
          <div>
            <button
              type="button"
              className="trust-privacy-toggle"
              aria-expanded={privacyOpen}
              aria-controls="canadian-privacy-panel"
              onClick={() => setPrivacyOpen((v) => !v)}
            >
              <strong>{t.trustPrivacy}</strong>
              <span className="chevron" aria-hidden="true">▾</span>
            </button>
            <div id="canadian-privacy-panel" className="trust-privacy-panel" hidden={!privacyOpen}>
              {t.privacyBody}
            </div>
          </div>
        </article>
      </section>

      <section className="section">
        <h2>{t.servicesTitle}</h2>
        <p className="lead">{t.servicesSub}</p>
        <div className="service-grid">
          {SERVICES.map(([key, photo]) => (
            <article className="service-card" key={key}>
              <img src={photo} alt="" />
              <div className="body">
                <h3>{t[key]}</h3>
                <div className="service-actions">
                  <Link className="btn btn-forest" href={`/find?category=${key}`}>{t.browseProviders}</Link>
                  <Link className="btn btn-coral" href={`/jobs?category=${key}`}>{t.browseJobsFor}</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <HowTracks />
      <p className="meta">{stats.workers} {t.workersCount} · {stats.jobs} {t.jobsCount}. {t.sampleNote}</p>

      <section className="cta-band">
        <div>
          <h2>{t.ctaTitle}</h2>
          <p>{t.ctaSub}</p>
        </div>
        <Link className="btn btn-coral" href="/signup">{t.signup}</Link>
      </section>
    </div>
  );
}
