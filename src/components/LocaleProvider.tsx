"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { dict, type Dict, type Locale } from "@/lib/i18n";

type Ctx = { locale: Locale; t: Dict; setLocale: (l: Locale) => void };

const LocaleContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "bravemir-locale";
const CHANGE_EVENT = "bravemir-locale-change";

// Fallback when storage is blocked (privacy modes, some webviews): the switch still works for the visit.
let memoryLocale: Locale = "ko";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function getSnapshot(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ko") memoryLocale = saved;
  } catch {
    // Storage unavailable: keep the in-memory value.
  }
  return memoryLocale;
}

function getServerSnapshot(): Locale {
  return "ko";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    memoryLocale = l;
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // Storage unavailable: the in-memory value is enough for this visit.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return (
    <LocaleContext.Provider value={{ locale, t: dict[locale] as Dict, setLocale }}>
      {/* Server and client render the same tree; framer skips transform animations itself
          for visitors who prefer reduced motion. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider");
  return ctx;
}
