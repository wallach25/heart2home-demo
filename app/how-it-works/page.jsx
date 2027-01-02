"use client";

import { HowTracks } from "../../components/HowTracks.jsx";
import { useApp } from "../../components/Providers.jsx";

export default function HowPage() {
  const { t } = useApp();
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{t.howPageTitle}</h1>
      </div>
      <HowTracks />
    </div>
  );
}
