import { useSyncExternalStore } from "react";

// The `dark` class on <html> is the single source of truth (set by /theme.js, flipped by ThemeToggle),
// so separate Astro islands stay in sync without sharing React state.
const subscribe = (onChange) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const isDark = () => document.documentElement.classList.contains("dark");

export const useDarkMode = () => useSyncExternalStore(subscribe, isDark);

export const toggleDarkMode = () => {
  const dark = document.documentElement.classList.toggle("dark");
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
};
