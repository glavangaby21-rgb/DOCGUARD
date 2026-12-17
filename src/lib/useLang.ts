"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "@/types";
import { DICTS } from "./i18n";
import { loadLang, saveLang } from "./storage";

const listeners = new Set<() => void>();
let current: Lang = "en";
let initialized = false;

function init() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const stored = loadLang();
  if (
    stored === "ru" ||
    stored === "es" ||
    stored === "ro" ||
    stored === "fr" ||
    stored === "de" ||
    stored === "en"
  ) {
    current = stored;
  }
}

export function setLang(lang: Lang) {
  current = lang;
  saveLang(lang);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): Lang {
  init();
  return current;
}

export function useLang(): { lang: Lang; t: (key: string) => string } {
  const lang = useSyncExternalStore(subscribe, getSnapshot, () => "en" as Lang);
  const dict = DICTS[lang] ?? DICTS.en;
  return {
    lang,
    t: (key: string) => dict[key] ?? DICTS.en[key] ?? key,
  };
}
