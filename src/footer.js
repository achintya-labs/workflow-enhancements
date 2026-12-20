/**
 * Footer: a small notice fixed to the bottom of every page saying the
 * extension is active, with a link to its source code.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 8. "Workflow Enhancements is being used on this page" footer
// ---------------------------------------------------------------------------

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
  if (!document.body || document.getElementById("iitm-extension-footer")) return;

  // Page-level CSS the footer needs (added once)
  if (!document.getElementById("iitm-extension-footer-style") && document.head) {
    const style = document.createElement("style");
    style.id = "iitm-extension-footer-style";
    style.textContent = `
      /* Room at the bottom so the fixed bar never covers the end of the page */
      body { padding-bottom: 40px !important; }

      /* On tablets the menu is a 52px rail on the left: keep the text clear of it */
      @media (min-width: 768px) and (max-width: 970px) {
        #iitm-extension-footer { padding-left: 62px !important; }
      }
    `;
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
