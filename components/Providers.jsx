"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { copy } from "../lib/copy.js";
import { Shell } from "./Shell.jsx";

const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  let body = options.body;
  if (body && !(body instanceof FormData) && typeof body !== "string") {
    headers["content-type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetch(`/api/${path}`, { credentials: "same-origin", ...options, headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "request_failed");
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export function Providers({ children }) {
  const [lang, setLang] = useState("en");
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("heart2home-lang");
    if (stored === "fr" || stored === "en") setLang(stored);
    api("me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("heart2home-lang", lang);
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: copy[lang],
      user,
      setUser,
      ready,
      api,
      refresh: async () => {
        const data = await api("me");
        setUser(data.user);
        return data.user;
      },
    }),
    [lang, user, ready],
  );

  return (
    <AppContext.Provider value={value}>
      <Shell>{children}</Shell>
    </AppContext.Provider>
  );
}
