export type Theme = "light" | "dark";

export const THEME_KEY = "qd-theme";

/** Light is the default; dark only when the visitor has chosen it. The OS colour scheme is deliberately ignored. */
export function resolveTheme(stored: string | null): Theme {
  return stored === "dark" ? "dark" : "light";
}

/** Runs before first paint (inlined in <head>) so there is no flash. Keep in sync with resolveTheme. */
export const THEME_INIT_SCRIPT = `(function(){try{document.documentElement.dataset.theme=localStorage.getItem("${THEME_KEY}")==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();`;
