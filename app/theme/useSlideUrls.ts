"use client";
import { useEffect, useState } from "react";
import { loadPhoto } from "../fleet/photoStore";

/** Resolves slide sources ("idb:<id>" uploads become blob URLs) to usable image URLs. */
export function useSlideUrls(srcs: string[]) {
  const [urls, setUrls] = useState<string[]>(() => srcs.map((s) => (s.startsWith("idb:") ? "" : s)));
  const key = srcs.join("|");
  useEffect(() => {
    let dead = false;
    const made: string[] = [];
    setUrls(srcs.map((s) => (s.startsWith("idb:") ? "" : s)));
    srcs.forEach((s, i) => {
      if (!s.startsWith("idb:")) return;
      loadPhoto(s).then((b) => {
        if (!b || dead) return;
        const u = URL.createObjectURL(b);
        made.push(u);
        setUrls((prev) => prev.map((x, n) => (n === i ? u : x)));
      });
    });
    return () => {
      dead = true;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return urls;
}
