/**
 * Sends the user to the login page when the session has ended.
 *
 * When logged out, the portal sometimes shows a signed-in page address with an
 * empty body instead of redirecting to the login page. A real portal page
 * always has the menu (#sidebar) or the top bar (#user-nav), so a page under
 * /student/ with neither, once loaded, is a logged-out page.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Address of the login page. */
const LOGIN_URL = "https://workflow.iitm.ac.in/student/";
/** Session-storage key holding the page the user was on when logged out. */
const RETURN_URL_KEY = "iitm-return-url";
/** Session-storage key and window (ms) for the loop guard, see justRedirectedFromHere. */
const RETURN_GUARD_KEY = "iitm-redirect-guard";
const RETURN_GUARD_MS = 2 * 60 * 1000;
/** How long to wait after the page loads before deciding it is blank (ms). */
const BLANK_PAGE_GRACE_MS = 1500;

/**
 * True if this is a portal page that should have a menu or top bar but
 * has neither. Our own additions (e.g. the footer) don't count.
 * @returns {boolean}
 */
function isBlankPortalPage() {
  if (!currentPathLower().startsWith("/student/")) return false;
  if (isLoginPage()) return false;
  if (isErrorPage()) return false;
  return !document.getElementById("sidebar") && !document.getElementById("user-nav");
}

/**
 * True if the server answered with an error (404 not found, 500, ...). Those
 * pages have no menu either, but logging in again would not fix them, and
 * going back to the same address after login would loop forever.
 * Uses the response status when the browser reports it, and otherwise the
 * wording of the page's title and text.
 * @returns {boolean}
 */
function isErrorPage() {
  const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (nav && nav.responseStatus >= 400) return true;
  const text = ((document.title || "") + " " + ((document.body && document.body.innerText) || "")).toLowerCase();
  return /\b(404|not found|http error|server error|resource cannot be found)\b/.test(text);
}

/**
 * True if this same address was already sent to the login page a moment ago.
 * Stops a loop: login -> back to the page -> blank -> login -> ...
 * @returns {boolean}
 */
function justRedirectedFromHere() {
  try {
    const last = JSON.parse(sessionStorage.getItem(RETURN_GUARD_KEY) || "null");
    return !!last && last.url === window.location.href && Date.now() - last.time < RETURN_GUARD_MS;
  } catch (e) {
    return false;
  }
}

/**
 * Registers a one-time check that redirects a blank portal page to the login
 * page. Waits for the page to finish loading, plus a short grace period, so a
 * slow page is not mistaken for a blank one. Call once, from the top window.
 */
function setupBlankPageRedirect() {
  const check = () => {
    setTimeout(() => {
      if (!isBlankPortalPage() || justRedirectedFromHere()) return;
      try {
        sessionStorage.setItem(RETURN_GUARD_KEY, JSON.stringify({ url: window.location.href, time: Date.now() }));
      } catch (e) {
        /* no guard available: the error-page check above still applies */
      }
      rememberReturnUrl();
      window.location.replace(LOGIN_URL);
    }, BLANK_PAGE_GRACE_MS);
  };
  if (document.readyState === "complete") check();
  else window.addEventListener("load", check, { once: true });
}

/** Remembers the current page so login can bring the user back to it. */
function rememberReturnUrl() {
  try {
    sessionStorage.setItem(RETURN_URL_KEY, window.location.href);
  } catch (e) {
    /* storage not available: login goes to the home page as usual */
  }
}

/**
 * Where to go once logged in. Returns the page remembered by
 * rememberReturnUrl() (once: it is forgotten) if it is a portal page other
 * than a login page, otherwise `fallback`.
 * @param {string} fallback Address to use when nothing is remembered.
 * @returns {string}
 */
function afterLoginUrl(fallback) {
  let saved = null;
  try {
    saved = sessionStorage.getItem(RETURN_URL_KEY);
    sessionStorage.removeItem(RETURN_URL_KEY);
  } catch (e) {
    return fallback;
  }
  if (!saved) return fallback;
  try {
    const url = new URL(saved);
    const path = url.pathname.toLowerCase();
    if (url.origin === window.location.origin && path.startsWith("/student/") && !LOGIN_PATHS.has(path)) {
      return url.href;
    }
  } catch (e) {
    /* not a valid address: ignore it */
  }
  return fallback;
}
