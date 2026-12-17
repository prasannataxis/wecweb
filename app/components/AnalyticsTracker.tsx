"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function sessionId(): string {
  let id = sessionStorage.getItem("wec_sid");
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem("wec_sid", id);
  }
  return id;
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      if (!pathname || pathname.startsWith("/admin") || navigator.doNotTrack === "1") return;
      const body = JSON.stringify({ path: pathname, referrer: document.referrer, sessionId: sessionId() });
      const blob = new Blob([body], { type: "application/json" });
      if (!(navigator.sendBeacon && navigator.sendBeacon("/api/track", blob))) {
        fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
      }
    } catch {
      // analytics must never break the site
    }
  }, [pathname]);
  return null;
}
