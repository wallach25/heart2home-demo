"use client";

import Link from "next/link";
import { useApp } from "../components/Providers.jsx";

export default function NotFound() {
  const { t } = useApp();
  return (
    <div className="wrap page-head">
      <h1>{t.notFound}</h1>
      <Link href="/">{t.goHome}</Link>
    </div>
  );
}
