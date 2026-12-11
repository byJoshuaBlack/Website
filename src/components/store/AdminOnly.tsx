"use client";

import { useEffect, useState, type ReactNode } from "react";

// Shows `children` to signed-in admins and `fallback` to everyone else, so a static page can let
// admins test what visitors cannot use yet. Cloudflare Access refuses the check for visitors.
export function AdminOnly({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/users/me", { credentials: "same-origin", redirect: "error" })
      .then((response) => (response.ok ? (response.json() as Promise<{ user?: { role?: string } | null }>) : null))
      .then((body) => live && setAdmin(body?.user?.role === "admin"))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return admin ? children : fallback;
}
