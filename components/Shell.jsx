"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "./Providers.jsx";

export function Shell({ children }) {
  const { t, lang, setLang, user, api, setUser } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await api("auth/logout", { method: "POST", body: {} });
    setUser(null);
    router.push("/");
  }

  const links = [
    ["/", t.brand],
    ["/find", t.navFind],
    ["/jobs", t.navJobs],
    ["/how-it-works", t.navHow],
    ["/pricing", t.navPricing],
  ];

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="logo" aria-label="Heart2Home">
            <img src="/logo.png" alt="Heart2Home" />
          </Link>
          <nav className="nav">
            {links.slice(1).map(([href, label]) => (
              <Link key={href} href={href} className={pathname === href ? "active" : ""}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <div className="lang-toggle" role="group" aria-label="Language">
              <button type="button" className={lang === "fr" ? "on" : ""} onClick={() => setLang("fr")}>FR</button>
              <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
            </div>
            {user ? (
              <>
                <Link className="btn btn-ghost hide-mobile" href="/dashboard">{t.dashboard}</Link>
                <Link className="btn btn-ghost hide-mobile" href="/messages">{t.messages}</Link>
                <button type="button" className="btn btn-forest hide-mobile" onClick={logout}>{t.logout}</button>
              </>
            ) : (
              <>
                <Link className="btn btn-ghost hide-mobile" href="/login">{t.login}</Link>
                <Link className="btn btn-forest hide-mobile" href="/signup">{t.signup}</Link>
              </>
            )}
            <button type="button" className="btn btn-ghost menu-btn" onClick={() => setOpen((v) => !v)}>{t.menu}</button>
          </div>
        </div>
        <div className={`wrap mobile-nav ${open ? "open" : ""}`}>
          {links.slice(1).map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setOpen(false)}>{t.dashboard}</Link>
              <Link href="/messages" onClick={() => setOpen(false)}>{t.messages}</Link>
              <Link href="/profile" onClick={() => setOpen(false)}>{t.profile}</Link>
              <button type="button" className="btn btn-forest" onClick={logout}>{t.logout}</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)}>{t.login}</Link>
              <Link href="/signup" onClick={() => setOpen(false)}>{t.signup}</Link>
            </>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <p>{t.footerBlurb}</p>
          <div className="footer-links">
            <Link href="/privacy">{t.privacy}</Link>
            <Link href="/how-it-works">{t.navHow}</Link>
            <Link href="/pricing">{t.navPricing}</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
