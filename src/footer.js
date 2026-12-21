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
      /* border-box: the theme makes body 100% of the window high, and the
         padding must count inside that or every page gets 40px taller than
         the window and scrolls */
      body { box-sizing: border-box !important; padding-bottom: 40px !important; }

      /* Menu text is white (the theme uses grey). Disabled items stay faded so
         they still look unavailable. */
      #sidebar a,
      #sidebar > ul > li > a,
      #sidebar > ul li ul li a { color: #ffffff !important; }
      #sidebar li.disabled > a { opacity: 0.45; }

      /* The theme gives a plain .span12 a fixed 940px width, wider than the
         content area on windows about 970px to 1200px wide: that made the
         whole page scroll sideways. Let it follow the content area. */
      #content .span12 { width: 100% !important; max-width: 100% !important; box-sizing: border-box; }

      /* The menu list is longer than the page, so the page padding above does
         not reach it: give the list its own space at the end */
      #sidebar > ul { padding-bottom: 48px !important; }

      /* Desktop (971px and wider): the menu is a fixed panel under the logo
         that scrolls on its own, down to the footer, instead of making the
         whole page taller. Its top edge is measured by sidebarScrolls(). */
      @media (min-width: 971px) {
        #sidebar {
          position: fixed !important;
          top: var(--iitm-sidebar-top, 77px) !important;
          bottom: 40px !important;
          left: 0 !important;
          width: 220px !important;
          height: auto !important;
          overflow-x: hidden;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #4a5560 transparent;
        }
        #sidebar > ul { padding-bottom: 0 !important; }

        /* The logo block and the top bar stay in view when the page scrolls.
           The logo block (#header) used to be a full-width band behind the
           page; now it is a 220px block above the menu, and the bar with the
           user name and Sign Out spans the rest of the width. The space the
           band took in the page flow moves into the body's top padding, so
           nothing else shifts (the theme's matching -10px/+10px margins on the
           body and the header are cleared too). */
        body {
          padding-top: var(--iitm-sidebar-top, 77px) !important;
          margin-top: 0 !important; /* the theme pulls the body up 10px ... */
        }
        #header {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          margin: 0 !important; /* ... and pushes the header down by the same */
          width: 220px !important;
          height: var(--iitm-sidebar-top, 77px) !important;
          z-index: 1001 !important;
        }
        #user-nav {
          position: fixed !important;
          top: 0 !important;
          left: 220px !important;
          right: 0 !important;
          height: 39px !important;
          background: #1f262d !important;
          z-index: 1001 !important;
        }
      }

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
