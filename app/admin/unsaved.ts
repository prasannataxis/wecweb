"use client";
import { useEffect, useRef } from "react";

export const UNSAVED_MESSAGE = "You have unsaved changes. Leave without saving them?";

/**
 * While `dirty`: warns on tab close/reload, asks before following any in-site link,
 * and calls `discard` when the page unmounts so unsaved edits don't linger in memory.
 */
export function useUnsavedGuard(dirty: boolean, discard: () => void) {
  const dirtyRef = useRef(dirty);
  const discardRef = useRef(discard);
  dirtyRef.current = dirty;
  discardRef.current = discard;

  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (!dirtyRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      if (a.pathname === location.pathname && a.search === location.search) return;
      if (!window.confirm(UNSAVED_MESSAGE)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
      if (dirtyRef.current) discardRef.current();
    };
  }, []);
}
