/**
 * Tab title, favicon, same-tab student link and the base-domain popup override.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Sets the tab title (PAGE_TITLE, with the page's menu name in front) and the favicon to the IITM icon.
 * Rewrites any existing icon links, or adds one if the page has none.
 * Safe to call repeatedly.
 */
function applyTitleAndFavicon() {
  // "Payment History | Workflow - IITM" once the menu entry for the page is known
  const label = currentMenuLabel();
  const wanted = label ? label + " | " + PAGE_TITLE : PAGE_TITLE;
  if (document.title !== wanted) {
    document.title = wanted;
  }

  // <head> may not exist yet because the script runs at document_start
  if (!document.head) return;

  // Also update the <title> element directly in case the page rewrites it
  const titleEl = document.head.querySelector("title");
  if (titleEl && titleEl.textContent.trim() !== wanted) {
    titleEl.textContent = wanted;
  }

  // Point every existing icon link at the IITM favicon
  const existingIcons = document.head.querySelectorAll(
    "link[rel~='icon'], link[rel='shortcut icon']"
  );
  existingIcons.forEach((link) => {
    if (link.href !== FAVICON_URL) {
      link.href = FAVICON_URL;
    }
  });

  // No icon link at all: add one (only once, tracked by its id)
  if (existingIcons.length === 0 && !document.getElementById("iitm-custom-favicon")) {
    const link = document.createElement("link");
    link.id = "iitm-custom-favicon";
    link.rel = "icon";
    link.type = "image/x-icon";
    link.href = FAVICON_URL;
    document.head.appendChild(link);
  }
}

/**
 * Landing page only: the "student login" links open the portal in a popup
 * through an inline `popup('...')` handler. This strips the handler and
 * turns them into plain links so they open in the same tab.
 */
function applyBaseDomainPopupOverride() {
  if (!isBaseDomainRoot()) return;

  const links = document.querySelectorAll(
    ".notification-messages .heading a[onclick*='popup('], a[onclick*='workflow.iitm.ac.in/student']"
  );
  links.forEach((a) => {
    // Reuse the URL passed to popup(...) and fall back to the student portal
    const onclickVal = a.getAttribute("onclick") || "";
    const match = onclickVal.match(/popup\(\s*['"]([^'"]+)['"]\s*\)/i);
    const targetUrl = match ? match[1] : "https://workflow.iitm.ac.in/student";

    a.removeAttribute("onclick");
    a.onclick = null;
    a.removeAttribute("target");
    a.setAttribute("href", targetUrl);
  });
}

// Backup for the function above: if a student portal link is clicked before
// it could be rewritten (or is re-created by the page), intercept the click
// in the capture phase and navigate in the current tab.
window.addEventListener(
  "click",
  (e) => {
    if (!isBaseDomainRoot()) return;
    const anchor = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!anchor) return;

    const onclickVal = anchor.getAttribute("onclick") || "";
    const hrefVal = anchor.getAttribute("href") || "";
    if (
      onclickVal.includes("workflow.iitm.ac.in/student") ||
      hrefVal.includes("workflow.iitm.ac.in/student")
    ) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "https://workflow.iitm.ac.in/student";
    }
  },
  true
);
