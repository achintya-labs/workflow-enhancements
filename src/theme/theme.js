/**
 * Dark mode: which theme is active, and the switch in the top bar.
 *
 * The choice is kept in the page's local storage ("light" or "dark"). Until
 * the user presses the switch there is no saved choice and the system's
 * colour scheme decides. The theme is applied by one class on <html>, so
 * the stylesheet (darkCss.js) never touches anything else.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Local storage key holding the user's choice: "dark" or "light". */
const THEME_STORAGE_KEY = "iitm-theme";
/** Class on <html> that turns dark mode on. */
const THEME_CLASS = "iitm-dark";
/** Id of the switch in the top bar. */
const THEME_TOGGLE_ID = "iitm-theme-toggle";

/** @returns {boolean} true if the page should be dark right now */
function isDarkTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch (e) {
    /* storage not available: fall back to the system setting */
  }
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/**
 * Adds the dark stylesheet (once) and sets the class on <html> to match the
 * current choice. Cheap enough to run on every page change. Runs as soon as
 * the script loads, before the page is drawn, so there is no light flash.
 */
function applyTheme() {
  const root = document.documentElement;
  if (!root) return;
  if (!document.getElementById("iitm-dark-style")) {
    const style = document.createElement("style");
    style.id = "iitm-dark-style";
    style.textContent = DARK_CSS;
    // <head> may not exist yet this early; <html> works too
    (document.head || root).appendChild(style);
  }
  // Pages inside a frame get extra rules (see darkCss.js)
  if (window !== window.top) root.classList.add("iitm-frame");
  markErrorPage();
  // The login page keeps its own look: there is no switch there to undo it
  const dark = isDarkTheme() && !isLoginPage();
  if (root.classList.contains(THEME_CLASS) !== dark) {
    root.classList.toggle(THEME_CLASS, dark);
  }
  const toggle = document.getElementById(THEME_TOGGLE_ID);
  if (toggle) setToggleLabel(toggle, dark);
}

/** Sets the switch's icon and hover text for the current theme. */
function setToggleLabel(link, dark) {
  const icon = link.querySelector(".iitm-theme-icon");
  const text = dark ? "Light mode" : "Dark mode";
  if (icon && icon.textContent !== (dark ? "\u2600" : "\u263E")) {
    icon.textContent = dark ? "\u2600" : "\u263E"; // sun / moon
  }
  if (link.title !== text) link.title = text;
}

/** Flips between dark and light and remembers the choice. */
function toggleTheme() {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDarkTheme() ? "light" : "dark");
  } catch (e) {
    /* storage not available: the choice lasts until the page reloads */
    document.documentElement.classList.toggle(THEME_CLASS);
    return;
  }
  applyTheme();
}

/**
 * Adds the switch to the top bar, at the far right, after Sign Out.
 * Pages without a top bar (the login page, which is never themed) get no
 * switch. Safe to call repeatedly.
 */
function addThemeToggle() {
  const list = document.querySelector("#user-nav > ul");
  if (!list || document.getElementById(THEME_TOGGLE_ID)) return;

  const item = document.createElement("li");
  const link = document.createElement("a");
  link.id = THEME_TOGGLE_ID;
  link.href = "#";
  const icon = document.createElement("span");
  icon.className = "iitm-theme-icon";
  link.appendChild(icon);
  link.addEventListener("click", (e) => {
    e.preventDefault();
    toggleTheme();
  });
  item.appendChild(link);
  list.appendChild(item);
  setToggleLabel(link, isDarkTheme());
}

// The page may be split into frames (e.g. the Ticket page); a change made in
// one frame reaches the others through this event
// Follow the system's light/dark setting live (only matters while the user
// has not chosen a theme with the switch: isDarkTheme() ignores it otherwise)
if (window.matchMedia) {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
}

window.addEventListener("storage", (e) => {
  if (e.key === THEME_STORAGE_KEY) applyTheme();
});

/**
 * Error pages (404, a server error screen) are plain server pages with their
 * own light layout and none of the portal's markup, so the portal's dark rules
 * do not reach them. They get the "frame" rules, which darken plain pages, and
 * a class of their own (see darkCss.js); the footer and the desktop layout
 * are left off them (see footer.js). The status is known as soon as the
 * script starts; the page's wording is checked once it has loaded.
 */
function markErrorPage() {
  const root = document.documentElement;
  if (!root || window !== window.top || root.classList.contains("iitm-error")) return;
  const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  let error = !!nav && nav.responseStatus >= 400;
  if (!error && document.body && !document.getElementById("sidebar") && !document.getElementById("user-nav") &&
      !isLoginPage() && document.body.innerText.length < 8000) {
    error = isErrorPage();
  }
  if (error) root.classList.add("iitm-error", "iitm-frame");
}
