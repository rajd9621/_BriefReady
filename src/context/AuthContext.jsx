import React, { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext(null);

async function call(url, options) {
  const res = await fetch(url, Object.assign({ credentials: "same-origin", headers: { "Content-Type": "application/json" } }, options));
  const type = res.headers.get("content-type") || "";
  if (!type.includes("application/json")) {
    /* a static host answers /api with index.html: accounts are simply off here */
    const err = new Error("Accounts need the BriefReady server. This copy is a static site, so the review works and history does not.");
    err.code = "no-api";
    throw err;
  }
  let data = {};
  try { data = await res.json(); } catch (e) { data = {}; }
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiOk, setApiOk] = useState(true);

  useEffect(() => {
    let alive = true;
    call("/api/auth/me")
      .then((d) => { if (alive) setUser(d.user || null); })
      .catch((err) => {
        if (!alive) return;
        setUser(null);
        if (err && err.code === "no-api") setApiOk(false);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const value = {
    user,
    loading,
    apiOk,
    async login(email, password) {
      const d = await call("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setUser(d.user);
      return d.user;
    },
    async signup(name, email, password) {
      const d = await call("/api/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
      setUser(d.user);
      return d.user;
    },
    async logout() {
      await call("/api/auth/logout", { method: "POST" }).catch(() => {});
      setUser(null);
    }
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
