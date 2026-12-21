/**
 * Entry point: runs every modification and re-applies them when the page changes.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// Startup
// ---------------------------------------------------------------------------

// Dark or light theme, applied before the page is drawn (see theme/theme.js)
applyTheme();
// The extension also loads in frames of a page (e.g. the Ticket page keeps its
// list in one): those get only the theme, and the rest runs in the page itself
if (window === window.top) {
  startExtension();
}

/** Starts every modification of the portal page (not used in frames). */
function startExtension() {
  // Registered immediately so Enter works as soon as the form appears
  setupEnterKeyHandler();
  // Sends the login form with fetch() so slow or failed logins can be handled
  // (registered once here, not in runAll, so listeners don't pile up)
  setupLoginSubmitHandler();
  // Makes the header logo clickable (registered once, like the handlers above)
  setupLogoClick();
  // Keeps the content panel reaching the footer when the window is resized
  window.addEventListener("resize", extendContentToBottom);
  window.addEventListener("resize", sizeGradeCardPdf);

  /**
   * Applies every modification. Each one checks the current page and does
   * nothing if it doesn't apply, and each is safe to run many times.
   */
  function runAll() {
    applyTheme();
    addThemeToggle();
    applyTitleAndFavicon();
    applyBaseDomainPopupOverride();
    applyLogoLink();
    removeHomeButton();
    removeAcademicCalendar();
    placeBasicDetailsBesideCourses();
    applyHomePageLayout();
    // Timetable card on the home page (see src/timetable/)
    applyTimetable();
    extendContentToBottom();
    enableSelectionAndClipboard();
    applyLoginModifications();
    applyRegistrationCaptchaModifications();
    injectGradeInfoButtons();
    injectStudentBasicInfoButton();
    // Grade card: PDF straight in the page instead of an iframe (see gradeCard.js)
    renderGradeCardPdf();
    addCurrentRegistrationItem();
    highlightCurrentMenuItem();
    // Phone and tablet layout fixes (see mobile.js)
    applyMobileFixes();
    // Where the fixed desktop menu starts: measured before the footer's styles
    // (which fix the menu in place) are added (see footer.js)
    measureSidebarTop();
    // Footer linking to the source code (see footer.js)
    applyFooter();
  }

  // The script runs at document_start, so wait for the DOM if it isn't ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runAll);
  } else {
    runAll();
  }

  // Re-apply on every page change, since the portal re-renders parts of the
  // page (e.g. after ASP.NET partial postbacks) and would undo the changes.
  const observer = new MutationObserver(() => {
    runAll();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
  });
}
