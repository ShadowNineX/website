import type { ThemeConfig } from "@/config/themes";

/** Serialization invariant: stringified inline, so runtime helpers stay inside or are passed in. */
export function installThemeController(
  config: ThemeConfig,
  resolveSeasonalTheme: (date: Date, dates: ThemeConfig["calendarDates"]) => string,
): void {
  "use strict";

  const { themes, defaultTheme, fallbackTheme, storageKey, calendarDates } = config;
  type Controller = {
    storageKey: string;
    selectedTheme: string;
    syncDocument(targetDocument: Document): void;
    selectTheme(value: unknown, persist: boolean): boolean;
  };
  type ThemeWindow = Window & { __shadowNineThemeController?: Controller };
  const themeWindow = window as ThemeWindow;
  const existing = themeWindow.__shadowNineThemeController;
  if (existing && existing.storageKey === storageKey) {
    existing.syncDocument(document);
    return;
  }

  const isConcreteTheme = (value: unknown): value is string =>
    typeof value === "string" && Object.hasOwn(themes, value);
  const isPreference = (value: unknown): value is string =>
    value === defaultTheme || isConcreteTheme(value);
  const readStoredTheme = () => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      return isPreference(stored) ? stored : defaultTheme;
    } catch {
      return defaultTheme;
    }
  };

  let refreshTimer: number | undefined;
  let cachedDay = "";
  let cachedAutoTheme = fallbackTheme;
  const getAutoTheme = (now: Date) => {
    const day = [now.getFullYear(), now.getMonth(), now.getDate()].join("-");
    if (day !== cachedDay) {
      cachedDay = day;
      const theme = resolveSeasonalTheme(now, calendarDates);
      cachedAutoTheme = isConcreteTheme(theme) ? theme : fallbackTheme;
    }
    return cachedAutoTheme;
  };
  const refresh = () => {
    controller.syncDocument(document);
    scheduleRefresh();
  };
  const scheduleRefresh = () => {
    if (refreshTimer !== undefined) window.clearTimeout(refreshTimer);
    refreshTimer = undefined;
    if (controller.selectedTheme !== defaultTheme) return;
    const now = new Date();
    const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    // Constructing local midnight handles both 23-hour and 25-hour DST days.
    refreshTimer = window.setTimeout(refresh, Math.max(100, nextDay.getTime() - now.getTime() + 100));
  };

  const controller: Controller = {
    storageKey,
    selectedTheme: readStoredTheme(),
    syncDocument(targetDocument) {
      const root = targetDocument?.documentElement;
      if (!root || root.getAttribute("data-theme-managed") !== "true") return;
      const effectiveTheme = this.selectedTheme === defaultTheme ? getAutoTheme(new Date()) : this.selectedTheme;
      root.setAttribute("data-theme", effectiveTheme);
      root.setAttribute("data-theme-preference", this.selectedTheme);
      const themeColor = targetDocument.querySelector("meta[data-site-theme-color]");
      if (themeColor) themeColor.setAttribute("content", themes[effectiveTheme].color);
      for (const select of targetDocument.querySelectorAll<HTMLSelectElement>("select[data-theme-select]")) {
        select.value = this.selectedTheme;
        select.disabled = false;
      }
    },
    selectTheme(value, persist) {
      if (!isPreference(value)) return false;
      this.selectedTheme = value;
      refresh();
      if (persist) {
        try {
          window.localStorage.setItem(storageKey, value);
        } catch {
          // Keep the in-memory choice so navigation still preserves it.
        }
      }
      return true;
    },
  };

  themeWindow.__shadowNineThemeController = controller;
  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof HTMLSelectElement && target.matches("select[data-theme-select]")) {
      controller.selectTheme(target.value, true);
    }
  });
  document.addEventListener("astro:before-swap", (event: Event) => {
    const incoming = (event as Event & { newDocument?: Document }).newDocument;
    if (incoming) controller.syncDocument(incoming);
  });
  document.addEventListener("astro:page-load", refresh);
  document.addEventListener("DOMContentLoaded", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  window.addEventListener("storage", (event) => {
    try {
      if (event.storageArea && event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }
    if (event.key !== null && event.key !== storageKey) return;
    controller.selectTheme(event.key === null || event.newValue === null ? defaultTheme : event.newValue, false);
  });

  refresh();
}
