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
// The bundled font (see layout/font.js), also in frames
applyFont();
// Runs inside the Transfer Credit frame (see page/nptelFrame.js)
applyNptelFrameFix();
// The extension also loads in frames of a page (e.g. the Ticket page keeps its
// list in one): those get only the theme, and the rest runs in the page itself
if (window === window.top) {
  startExtension();
}

/** Starts every modification of the portal page (not used in frames). */
function startExtension() {
  // Logged-out pages that come up blank go to the login page (sessionRedirect.js)
  setupBlankPageRedirect();
  // Session counter and frame sizing (see layout/sessionTimer.js, frameHeight.js)
  setupSessionTimer();
  setupFrameResize();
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
  // Narrowing the window (split screen) turns the mobile layout on
  window.addEventListener("resize", applyMobileFixes);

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
    tidyMenuItems();
    addCurrentRegistrationItem();
    // Groups, filter box and tooltips for the menu (see layout/menuGroups.js)
    organizeMenu();
    labelMenuLinks();
    addMenuFilter();
    highlightCurrentMenuItem();
    // Title for pages that have none (see layout/pageTitle.js)
    addMissingPageTitle();
    // The tab title needs the menu entry found just above
    applyTitleAndFavicon();
    addLandmarks();
    formatAmounts();
    sizeContentFrames();
    addSessionTimer();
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
  // Many changes often arrive together (and our own edits cause more), so
  // they are collapsed into a single run per animation frame
  let runQueued = false;
  const observer = new MutationObserver(() => {
    if (runQueued) return;
    runQueued = true;
    requestAnimationFrame(() => {
      runQueued = false;
      runAll();
    });
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
}
