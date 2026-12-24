/**
 * Footer: a small notice fixed to the bottom of every page saying the
 * extension is active, with a link to its source code. The page-level CSS it
 * needs is in footerCss.js.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Adds the footer (once). It is fixed to the bottom edge of the screen, so it
 * is always at the bottom whatever the page layout: the student pages have a
 * very long menu beside short content, which left a normal in-page footer
 * stranded in the middle. It uses the portal's dark header colour so it is
 * readable on both the light and dark pages. The link opens the source
 * repository in a new tab. Built with DOM calls only. Does nothing until
 * <body> exists, and does nothing if the footer is already there, so it is
 * safe to call repeatedly.
 */
function applyFooter() {
  // Error pages are plain server pages: no footer, no portal layout rules
  if (document.documentElement.classList.contains("iitm-error")) return;
  if (!document.body || document.getElementById("iitm-extension-footer")) return;

  // Page-level CSS the footer needs (added once)
  if (!document.getElementById("iitm-extension-footer-style") && document.head) {
    const style = document.createElement("style");
    style.id = "iitm-extension-footer-style";
    style.textContent = FOOTER_CSS;
    document.head.appendChild(style);
  }

  const footer = document.createElement("div");
  footer.id = "iitm-extension-footer";
  footer.style.cssText = `
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 900;
    box-sizing: border-box;
    padding: 10px 12px;
    text-align: center;
    font-size: 12px;
    line-height: 1.4;
    color: #d0d5da;
    background-color: ${BUTTON_COLOR};
  `;

  const text = document.createElement("span");
  text.textContent = "Workflow Enhancements is being used on this page \u00b7 ";

  const link = document.createElement("a");
  link.href = REPO_URL;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "GitHub";
  link.style.cssText = "color: #ffffff; text-decoration: underline;";

  footer.append(text, link);
  document.body.appendChild(footer);
}

/**
 * Measures where the desktop menu panel starts (just under the logo) and
 * stores it for the style rule above. Measured once, before the panel is
 * fixed in place, since a fixed panel no longer shows its natural position.
 * Safe to call repeatedly.
 */
function measureSidebarTop() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar || sidebar.dataset.iitmTop) return;
  // Wait until the page layout is in place, otherwise the number is wrong
  if (getComputedStyle(sidebar).position === "fixed") return;
  const top = Math.round(sidebar.getBoundingClientRect().top + window.scrollY);
  if (top <= 0) return;
  sidebar.dataset.iitmTop = String(top);
  document.documentElement.style.setProperty("--iitm-sidebar-top", top + "px");
}
