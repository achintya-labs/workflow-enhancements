/**
 * Entry point: runs every modification and re-applies them when the page changes.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// Startup
// ---------------------------------------------------------------------------

// Registered immediately so Enter works as soon as the form appears
setupEnterKeyHandler();

/**
 * Applies every modification. Each one checks the current page and does
 * nothing if it doesn't apply, and each is safe to run many times.
 */
function runAll() {
  applyTitleAndFavicon();
  applyBaseDomainPopupOverride();
  enableSelectionAndClipboard();
  applyLoginModifications();
  applyRegistrationCaptchaModifications();
  injectGradeInfoButtons();
  injectStudentBasicInfoButton();
  // Phone and tablet layout fixes (see mobile.js)
  applyMobileFixes();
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
