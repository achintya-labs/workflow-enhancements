/**
 * The "Menu" toggle button that collapses the side menu on phones and tablets.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Adds a "Menu" toggle button at the top of the sidebar so the menu can be
 * collapsed on phones (the portal's own toggle is missing). The button is
 * only visible on narrow screens, see applyMobileStyles. The sidebar is
 * re-rendered by the page, so this adds the button again when it is gone.
 */
function applyMenuToggle() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;
  wrapBareMenuLabels(sidebar);
  if (document.getElementById("iitm-menu-toggle")) return;

  const btn = document.createElement("button");
  btn.id = "iitm-menu-toggle";
  btn.type = "button";
  const icon = document.createElement("span");
  icon.textContent = "\u2630";
  const label = document.createElement("span");
  label.className = "iitm-menu-label";
  label.textContent = "Menu";
  btn.append(icon, label);
  btn.setAttribute("aria-label", "Menu");
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    sidebar.classList.toggle("iitm-menu-open");
  });
  sidebar.insertBefore(btn, sidebar.firstChild);
  setupMenuAutoClose();
}

/** True on phone and tablet widths (970px or less), where the menu toggles. */
function isSmallWidth() {
  return window.matchMedia("(max-width: 970px)").matches;
}

let menuAutoCloseReady = false;

/**
 * Closes the expanded menu when a menu entry is tapped or anything outside
 * the menu is tapped (on tablets it covers the page, on phones it pushes the
 * page down). Registered once.
 */
function setupMenuAutoClose() {
  if (menuAutoCloseReady) return;
  menuAutoCloseReady = true;
  document.addEventListener("click", (e) => {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar || !isSmallWidth() || !sidebar.classList.contains("iitm-menu-open")) return;
    const inMenu = sidebar.contains(e.target);
    const onToggle = e.target.closest && e.target.closest("#iitm-menu-toggle");
    const onEntry = inMenu && e.target.closest && e.target.closest("#sidebar > ul > li > a");
    if (onToggle) return; // the button handles itself
    if (!inMenu || onEntry) sidebar.classList.remove("iitm-menu-open");
  });
}

/**
 * Wraps menu labels that are bare text (e.g. "Reimbursement") in a <span>, like
 * every other entry, so the rail CSS can hide and show them and every label
 * lines up. Runs on every screen size. Safe to repeat.
 * @param {HTMLElement} sidebar
 */
function wrapBareMenuLabels(sidebar) {
  for (const link of sidebar.querySelectorAll("#sidebar > ul > li > a")) {
    for (const node of Array.from(link.childNodes)) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      // Stray whitespace between the icon and the label shows as a gap
      if (!node.textContent.trim()) {
        if (node.previousSibling && node.previousSibling.tagName === "I") node.remove();
        continue;
      }
      const span = document.createElement("span");
      span.textContent = node.textContent.trim();
      link.replaceChild(span, node);
    }
  }
}
