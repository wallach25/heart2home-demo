"use client";

import { useEffect, useState } from "react";
import { useApp } from "./Providers.jsx";

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export function InstallApp() {
  const { t } = useApp();
  const [deferred, setDeferred] = useState(null);
  const [iosHint, setIosHint] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    if (isStandalone()) return;
    setHidden(false);
    if (isIos()) setIosHint(true);
    function onPrompt(event) {
      event.preventDefault();
      setDeferred(event);
      setIosHint(false);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (hidden) return null;

  async function install() {
    if (!deferred) {
      setIosHint(true);
      return;
    }
    deferred.prompt();
    await deferred.userChoice.catch(() => undefined);
    setDeferred(null);
  }

  return (
    <div className="install-card">
      <button type="button" className="btn btn-forest" onClick={install}>{t.installApp}</button>
      {iosHint ? <p>{t.installIos}</p> : null}
      {!deferred && !iosHint ? <p>{t.installHint}</p> : null}
    </div>
  );
}
