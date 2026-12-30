/// <reference types="bun" />
import { expect, test } from "bun:test";
import vm from "node:vm";
import { installThemeController } from "../src/scripts/theme-controller";
import { getSeasonalTheme } from "../src/scripts/seasonal-theme";
import { themeConfig } from "../src/config/themes";

const config = themeConfig;
const serializedBootstrap = `(${installThemeController.toString()})(${JSON.stringify(config)}, ${getSeasonalTheme.toString()});`;

class Element {
  attributes = new Map<string, string>();
  value = "";
  textContent = "";
  dataset: Record<string, string> = {};
  disabled = false;

  constructor(attributes: Record<string, string> = {}) {
    for (const [name, value] of Object.entries(attributes)) this.attributes.set(name, value);
  }

  getAttribute(name: string) { return this.attributes.get(name) ?? null; }
  setAttribute(name: string, value: string) { this.attributes.set(name, value); }
  matches(selector: string) { return selector === "select[data-theme-select]" && this.attributes.has("data-theme-select"); }
}

class FakeDocument {
  hidden = false;
  listeners = new Map<string, Array<(event: any) => void>>();
  documentElement: Element;
  meta: Element;
  selects: Element[];
  autoLabels: Element[];
  autoStatuses: Element[];

  constructor({ managed = true, selects = 1 } = {}) {
    this.documentElement = new Element();
    this.documentElement.dataset = managed ? { themeManaged: "true" } : { themeManaged: "false", theme: "tails" };
    this.meta = new Element({ "data-site-theme-color": "" });
    this.selects = Array.from({ length: selects }, () => {
      const select = new Element({ "data-theme-select": "" });
      select.disabled = true;
      return select;
    });
    this.autoLabels = this.selects.map(() => Object.assign(new Element(), { value: "auto", textContent: "Auto" }));
    this.autoStatuses = this.selects.map(() => new Element());
  }

  addEventListener(name: string, listener: (event: any) => void) {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }
  emit(name: string, event: any = {}) { for (const listener of this.listeners.get(name) ?? []) listener(event); }
  querySelector(selector: string) { return selector === "meta[data-site-theme-color]" ? this.meta : null; }
  querySelectorAll(selector: string) {
    switch (selector) {
      case "select[data-theme-select]": return this.selects;
      case "option[data-theme-auto-label]": return this.autoLabels;
      case "[data-theme-auto-status]": return this.autoStatuses;
      default: return [];
    }
  }
}

function boot(
  options: ConstructorParameters<typeof FakeDocument>[0] = {},
  storage: Record<string, string> = {},
  startingDate = new Date(2027, 0, 15, 12),
) {
  let now = startingDate.getTime();
  class Clock extends Date {
    constructor(...args: number[]) {
      super(args.length === 0 ? now : args.length === 1 ? args[0] :
        new Date(args[0], args[1], args[2], args[3] ?? 0).getTime());
    }
  }
  const timers = new Map<number, { callback: () => void; delay: number }>();
  let nextTimerId = 0;
  const document = new FakeDocument(options);
  const windowListeners = new Map<string, Array<(event: any) => void>>();
  const calls = { get: 0, set: 0 };
  const window: any = {
    localStorage: {
      getItem(key: string) { calls.get++; return storage[key] ?? null; },
      setItem(key: string, value: string) { calls.set++; storage[key] = value; },
    },
    setTimeout(callback: () => void, delay: number) {
      timers.set(++nextTimerId, { callback, delay });
      return nextTimerId;
    },
    clearTimeout(id: number) { timers.delete(id); },
    addEventListener(name: string, listener: (event: any) => void) {
      windowListeners.set(name, [...(windowListeners.get(name) ?? []), listener]);
    },
  };
  const context = vm.createContext({ window, document, JSON, Object, Array, RegExp, String, Date: Clock, HTMLSelectElement: Element });
  vm.runInContext(serializedBootstrap, context);
  const emit = (name: string, event: any = {}) => windowListeners.get(name)?.forEach((listener) => listener(event));
  return {
    calls, context, document, emit, emitStorage: (event: any) => emit("storage", event), storage, timers, window,
    setClock(date: Date) { now = date.getTime(); },
    fireTimer() {
      const first = timers.entries().next().value;
      if (!first) throw new Error("No scheduled theme refresh");
      const [id, timer] = first;
      timers.delete(id);
      timer.callback();
    },
  };
}

test("serialized bootstrap uses Auto without writing on a first visit", () => {
  const app = boot();
  expect(app.document.documentElement.dataset.theme).toBe("winter");
  expect(app.document.documentElement.dataset.themePreference).toBe("auto");
  expect(app.document.meta.getAttribute("content")).toBe("#16283a");
  expect(app.document.autoLabels[0].textContent).toBe("Auto · Winter");
  expect(app.document.autoLabels[0].value).toBe("auto");
  expect(app.document.autoStatuses[0].textContent).toBe("Automatic theme: Winter.");
  expect(app.calls.set).toBe(0);
});

test("serialized bootstrap persists registered choices and rejects an invalid choice", () => {
  const app = boot();
  const select = app.document.selects[0];
  select.value = "tails";
  app.document.emit("change", { target: select });
  expect(app.storage[config.storageKey]).toBe("tails");
  select.value = "gta6";
  app.document.emit("change", { target: select });
  expect(app.storage[config.storageKey]).toBe("gta6");
  const writes = app.calls.set;
  select.value = "not-a-theme";
  app.document.emit("change", { target: select });
  expect(app.calls.set).toBe(writes);
  expect(app.document.documentElement.dataset.theme).toBe("gta6");
});

test("a visitor's saved GTA6 choice overrides Auto", () => {
  const app = boot({}, { [config.storageKey]: "gta6" });
  expect(app.document.documentElement.dataset.theme).toBe("gta6");
  expect(app.document.documentElement.dataset.themePreference).toBe("gta6");
  expect(app.document.meta.getAttribute("content")).toBe("#24112e");
  expect(app.document.selects[0].value).toBe("gta6");
  expect(app.calls.set).toBe(0);
});

test("prototype property names are rejected from storage, controls, and storage events", () => {
  const app = boot({}, { [config.storageKey]: "__proto__" });
  const select = app.document.selects[0];
  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("auto");
  expect(app.document.meta.getAttribute("content")).toBe("#16283a");

  select.value = "constructor";
  app.document.emit("change", { target: select });
  app.emitStorage({ key: config.storageKey, newValue: "toString", storageArea: app.window.localStorage });

  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("auto");
  expect(app.document.documentElement.dataset.theme).toBe("winter");
  expect(app.document.meta.getAttribute("content")).toBe("#16283a");
  expect(app.calls.set).toBe(0);
});

test("repeated serialized execution remains singleton and synchronizes transitions", () => {
  const app = boot();
  vm.runInContext(serializedBootstrap, app.context);
  expect(app.document.listeners.get("change")).toHaveLength(1);
  const incoming = new FakeDocument({ selects: 2 });
  app.document.emit("astro:before-swap", { newDocument: incoming });
  expect(incoming.documentElement.dataset.theme).toBe("winter");
  expect(incoming.selects[0].value).toBe("auto");
  expect(incoming.selects[0].disabled).toBe(false);
  expect(incoming.autoLabels.every((option) => option.textContent === "Auto · Winter")).toBe(true);
  expect(incoming.autoStatuses.every((status) => status.textContent === "Automatic theme: Winter.")).toBe(true);
  (app.context as any).document = incoming;
  app.document.emit("astro:page-load");
  expect(incoming.selects.every((select) => select.value === "auto" && !select.disabled)).toBe(true);
});

test("storage failures, cross-tab removal, and an unmanaged document preserve the right boundaries", () => {
  const app = boot();
  app.emitStorage({ key: config.storageKey, newValue: "tails", storageArea: {} });
  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("auto");
  app.window.localStorage.setItem = () => { throw new Error("blocked"); };
  const select = app.document.selects[0];
  select.value = "tails";
  app.document.emit("change", { target: select });
  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("tails");
  app.emitStorage({ key: config.storageKey, newValue: null, storageArea: app.window.localStorage });
  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("auto");
  app.emitStorage({ key: config.storageKey, newValue: "tails", storageArea: app.window.localStorage });
  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("tails");
  app.emitStorage({ key: null, newValue: null, storageArea: app.window.localStorage });
  expect(app.window.__shadowNineThemeController.selectedTheme).toBe("auto");
  const unmanaged = new FakeDocument({ managed: false });
  app.document.emit("astro:before-swap", { newDocument: unmanaged });
  expect(unmanaged.documentElement.dataset.theme).toBe("tails");
  expect(unmanaged.documentElement.dataset.themePreference).toBeUndefined();
  expect(unmanaged.meta.getAttribute("content")).toBeNull();
  expect(unmanaged.autoLabels[0].textContent).toBe("Auto");
  expect(unmanaged.autoStatuses[0].textContent).toBe("");
});

test("switching to Auto restores the right seasonal theme and persists Auto", () => {
  const app = boot({}, { [config.storageKey]: "christmas" }, new Date(2027, 1, 14, 12));
  expect(app.document.documentElement.dataset.theme).toBe("christmas");
  expect(app.document.autoLabels[0].textContent).toBe("Auto");
  expect(app.document.autoStatuses[0].textContent).toBe("");
  expect(app.timers.size).toBe(0);
  const select = app.document.selects[0];
  select.value = "auto";
  app.document.emit("change", { target: select });
  expect(app.storage[config.storageKey]).toBe("auto");
  expect(select.value).toBe("auto");
  expect(app.document.documentElement.dataset.theme).toBe("valentine");
  expect(app.document.meta.getAttribute("content")).toBe(config.themes.valentine.color);
  expect(app.document.autoLabels[0].textContent).toBe("Auto · Valentine’s Day");
  expect(app.document.autoStatuses[0].textContent).toBe("Automatic theme: Valentine’s Day.");
  expect(app.timers.size).toBe(1);
});

test("Auto refreshes in place at local midnight and recovers after suspension", () => {
  const app = boot({}, {}, new Date(2027, 1, 13, 23, 59, 59));
  expect(app.document.documentElement.dataset.theme).toBe("winter");
  expect([...app.timers.values()][0].delay).toBe(1_100);
  app.setClock(new Date(2027, 1, 14, 0, 0, 0, 100));
  app.fireTimer();
  expect(app.document.documentElement.dataset.theme).toBe("valentine");
  expect(app.document.selects[0].value).toBe("auto");
  app.setClock(new Date(2027, 6, 15, 12));
  app.document.emit("visibilitychange");
  expect(app.document.documentElement.dataset.theme).toBe("summer");
  expect(app.timers.size).toBe(1);
  expect(app.calls.set).toBe(0);
});

test("an explicit theme stays fixed across rollover, visibility and navigation", () => {
  const app = boot({}, { [config.storageKey]: "tails" }, new Date(2027, 1, 13, 23, 59, 59));
  app.setClock(new Date(2027, 1, 14, 8));
  app.emit("focus");
  expect(app.document.documentElement.dataset.theme).toBe("tails");
  expect(app.timers.size).toBe(0);
  const incoming = new FakeDocument();
  app.document.emit("astro:before-swap", { newDocument: incoming });
  expect(incoming.documentElement.dataset.theme).toBe("tails");
  expect(incoming.selects[0].value).toBe("tails");
});

test("Auto's label follows the November anniversary rollover without changing its value", () => {
  const app = boot({}, {}, new Date(2027, 10, 18, 23, 59, 59));
  for (const [day, expectedTheme, expectedLabel] of [
    [19, "gta6", "GTA6"], [20, "autumn", "Autumn"], [21, "tails", "Tails"], [22, "autumn", "Autumn"],
  ] as const) {
    app.setClock(new Date(2027, 10, day, 0, 0, 0, 100));
    app.fireTimer();
    expect(app.document.documentElement.dataset.theme).toBe(expectedTheme);
    expect(app.document.selects[0].value).toBe("auto");
    expect(app.document.autoLabels[0].textContent).toBe(`Auto · ${expectedLabel}`);
    expect(app.document.autoStatuses[0].textContent).toBe(`Automatic theme: ${expectedLabel}.`);
  }
  expect(app.calls.set).toBe(0);
});

test("manually chosen theme is not overridden by either November anniversary", () => {
  const app = boot({}, { [config.storageKey]: "christmas" }, new Date(2027, 10, 19, 12));
  expect(app.document.documentElement.dataset.theme).toBe("christmas");
  expect(app.document.autoLabels[0].textContent).toBe("Auto");
  expect(app.document.autoStatuses[0].textContent).toBe("");
  app.setClock(new Date(2027, 10, 21, 12));
  app.emit("focus");
  expect(app.document.documentElement.dataset.theme).toBe("christmas");
  expect(app.storage[config.storageKey]).toBe("christmas");
});
