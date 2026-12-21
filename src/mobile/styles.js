/**
 * Adds the mobile stylesheet. Its CSS is split by screen size into
 * cssBase.js, cssPhone.js, cssTablet.js and cssHeader.js.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Adds the mobile stylesheet (once). It:
 *  - lets wide tables and grids scroll sideways inside their own box instead
 *    of stretching the whole page,
 *  - lets the JSON export buttons sit under the widget title instead of
 *    floating over it,
 *  - turns the sidebar into a collapsible menu: a full-width list on phones
 *    and an icon rail on tablets (see applyMenuToggle for the button),
 *  - stacks the logo and user bar so they don't overlap,
 *  - keeps the page from scrolling sideways,
 *  - stops inputs from zooming the page when focused (needs 16px text).
 * CSS only, so the portal's own elements are not moved or changed.
 */
function applyMobileStyles() {
  if (document.getElementById("mobile-fixes-style") || !document.head) return;

  const style = document.createElement("style");
  style.id = "mobile-fixes-style";
  style.textContent = MOBILE_CSS_BASE + MOBILE_CSS_PHONE + MOBILE_CSS_TABLET + MOBILE_CSS_HEADER;
  document.head.appendChild(style);
}
