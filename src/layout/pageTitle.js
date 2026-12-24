/**
 * Adds a page title to pages that have none, using the name of the menu entry
 * for the page (e.g. "Linear Grade Card"), in the same style as the portal's
 * own titles (see the page-title rules in footerCss.js).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Id of the title this file adds. */
const PAGE_TITLE_ID = "iitm-page-title";

/**
 * True if the page itself already shows a title. A title inside a frame does
 * not count: the page gets its own title above the frame regardless.
 * @returns {boolean}
 */
function pageHasOwnTitle() {
  const own = [
    "#content h5.pagehead",
    "#content .container-fluid > h5:has(+ hr)",
    "#content-header:not([style*='display: none']) h1"
  ].join(",");
  for (const el of document.querySelectorAll(own)) {
    if (el.id !== PAGE_TITLE_ID) return true;
  }
  return false;
}

/**
 * Adds the title if the page has none, and takes it away again if the page
 * gets one of its own later. Does nothing on the login page, the Linear Grade
 * Card page, or pages that are not in the menu. Safe to call repeatedly.
 */
function addMissingPageTitle() {
  const existing = document.getElementById(PAGE_TITLE_ID);
  const container = document.querySelector("#content .container-fluid");
  const entry = document.querySelector("#sidebar > ul > li.iitm-current > a");
  const isHome = entry && entry.closest("#" + CURRENT_REGISTRATION_ITEM_ID);
  // The menu name, or for script-link pages the name from MENU_PAGE_ALIASES
  const text = currentMenuLabel();

  if (!container || !text || isHome || isLoginPage() || isGradeCardPage() || pageHasOwnTitle()) {
    if (existing) existing.remove();
    return;
  }

  if (existing && existing.parentNode === container) {
    if (existing.textContent !== text) existing.textContent = text;
    return;
  }
  if (existing) existing.remove();
  const title = document.createElement("h5");
  title.id = PAGE_TITLE_ID;
  title.className = "pagehead";
  title.textContent = text;
  container.insertBefore(title, container.firstChild);
}
