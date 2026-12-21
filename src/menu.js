/**
 * Side menu: a "Current Registration" entry at the top, and one consistent
 * "you are here" highlight.
 *
 * The portal only highlights the open page on some pages (it sets class
 * "active" on a menu item, and its stylesheet then adds a blue background,
 * an arrow and blue top/bottom lines that look like an underline). This
 * file ignores that and decides the highlight itself from the address bar,
 * on every page.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 10. Side menu
// ---------------------------------------------------------------------------

/**
 * Adds (once) the menu styles: the single highlight style, and no
 * underline or arrow on any menu entry.
 */
function applyMenuStyle() {
  if (document.getElementById("iitm-menu-style")) return;
  const style = document.createElement("style");
  style.id = "iitm-menu-style";
  style.textContent = `
    #sidebar a { text-decoration: none !important; }
    /* The portal's own "active" look: plain, like every other entry */
    #sidebar > ul > li.active { border-top-color: #37414b !important; border-bottom-color: #1f262d !important; background-color: transparent; }
    #sidebar > ul > li.active > a { background: none !important; }
    /* The one highlight: same blue as hovering, no lines, no arrow */
    #sidebar > ul > li.iitm-current,
    #sidebar > ul > li.iitm-current:hover { background-color: #27a9e3 !important; }
    #sidebar > ul > li.iitm-current > a { background: none !important; }
  `;
  (document.head || document.documentElement).appendChild(style);
}

/**
 * Puts a "Current Registration" entry first in the menu. It goes to the home
 * page (BASIC_INFO_URL), which is the current registration page.
 * Safe to call repeatedly: it only adds the entry once.
 */
function addCurrentRegistrationItem() {
  const list = document.querySelector("#sidebar > ul");
  if (!list) return;

  let item = document.getElementById(CURRENT_REGISTRATION_ITEM_ID);
  if (item) {
    // Keep it first even if the portal adds entries later
    if (list.firstElementChild !== item) list.insertBefore(item, list.firstChild);
    return;
  }

  item = document.createElement("li");
  item.id = CURRENT_REGISTRATION_ITEM_ID;
  item.className = "glossymenu";
  const link = document.createElement("a");
  link.href = BASIC_INFO_URL;
  // Same icon markup as the portal's other entries (Bootstrap glyph icon)
  const icon = document.createElement("i");
  icon.className = "icon icon-list-alt";
  link.appendChild(icon);
  const label = document.createElement("span");
  label.textContent = "Current Registration";
  link.appendChild(label);
  item.appendChild(link);
  list.insertBefore(item, list.firstChild);
}

/**
 * Highlights the menu entry for the page that is open, and clears every
 * other highlight (including the portal's own "active" class).
 *  - An entry matches when its link has the same path as the address bar
 *    (case ignored; the portal is inconsistent about capital letters).
 *  - A match inside a sub-menu highlights the top-level entry it belongs to.
 * Safe to call repeatedly: it only touches what is out of date.
 */
function highlightCurrentMenuItem() {
  applyMenuStyle();
  const list = document.querySelector("#sidebar > ul");
  if (!list) return;

  const here = window.location.pathname.toLowerCase();
  let current = null;
  for (const link of list.querySelectorAll("a[href]")) {
    let path;
    try {
      const url = new URL(link.getAttribute("href"), window.location.href);
      if (!/^https?:$/.test(url.protocol)) continue; // javascript: links
      path = url.pathname.toLowerCase();
    } catch (e) {
      continue;
    }
    if (path === here) {
      current = link.closest("#sidebar > ul > li");
      break;
    }
  }

  // The portal's own highlight is dropped everywhere
  for (const li of list.querySelectorAll("li.active")) li.classList.remove("active");
  for (const li of list.querySelectorAll("li.iitm-current")) {
    if (li !== current) li.classList.remove("iitm-current");
  }
  if (current && !current.classList.contains("iitm-current")) {
    current.classList.add("iitm-current");
  }
}
