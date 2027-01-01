"use client";

import { useApp } from "../../components/Providers.jsx";

export default function PrivacyPage() {
  const { t } = useApp();
  return (
    <div className="wrap section">
      <div className="page-head"><h1>{t.trustPrivacy}</h1></div>
      <article className="panel"><p>{t.privacyBody}</p></article>
    </div>
  );
}
