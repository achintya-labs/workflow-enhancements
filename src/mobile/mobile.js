/**
 * Mobile and tablet fixes, entry point. Makes the desktop-only portal usable on
 * small screens:
 *   up to 767px    phones: collapsible full-width menu
 *   768 - 970px    tablets: icon rail menu on the left
 *   up to 970px    header and user bar stacked
 * Everything is CSS plus a few small DOM additions.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Applies all the mobile fixes. The width-based fixes always run. The rest
 * runs only on phones and small touch screens so the desktop layout is left
 * untouched. Safe to call repeatedly: every step checks whether it has
 * already been done.
 */
function applyMobileFixes() {
  // Width-based fixes: apply on any device
  applyWidthBasedFixes();
  if (!isMobileDevice()) {
    keepStylesLast();
    return;
  }
  // Phones and tablets only
  applyMobileViewport();
  applyMobileStyles();
  applyMenuToggle();
  hideBrowserNotice();
  // Last, so our stylesheets end up after the portal's (see keepStylesLast)
  keepStylesLast();
}
