/**
 * What happens after the login request: reading the server's answer, and
 * recovering when the request failed (checking whether the login worked anyway).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Handles a reply that is the login page again (the login did not redirect).
 *  - session already open -> go to the dashboard
 *  - the page has no login form -> assume it worked, go to the dashboard
 *  - otherwise show the portal's error and refresh the form's hidden fields
 *    so the next attempt is accepted by the server
 * @param {string} html The reply's HTML.
 * @param {HTMLFormElement} form The live login form.
 * @returns {boolean} True if navigating away.
 */
function handleLoginPageResponse(html, form) {
  const doc = new DOMParser().parseFromString(html, "text/html");

  // No login form in the reply: not the login page any more
  if (!doc.getElementById("txtUserName")) {
    window.location.assign(afterLoginUrl(BASIC_INFO_URL));
    return true;
  }

  const errorText = (
    (doc.getElementById(LOGIN_LABEL_ERROR_ID) || {}).textContent ||
    (doc.getElementById(LOGIN_ERROR_ID) || {}).textContent ||
    ""
  ).trim();

  if (errorText.includes(SESSION_ERROR_TEXT)) {
    redirectTriggered = true;
    window.location.assign(afterLoginUrl(BASIC_INFO_URL));
    return true;
  }

  // The server issues new hidden values with every page (ViewState etc.); the
  // next attempt must use them. The captcha field is left alone: a fresh
  // random value is put in the request each time.
  doc.querySelectorAll("input[type='hidden'][name]").forEach((hidden) => {
    if (hidden.id === LOGIN_CAPTCHA_HIDDEN_ID) return;
    const live = form.elements[hidden.name];
    if (live && live.type === "hidden") live.value = hidden.value;
  });

  setLoginMessage(errorText || "Login did not complete. Please try again.", true);
  return false;
}

/**
 * After a failed request, checks whether the login actually went through
 * (the server may have finished after we stopped waiting). If it did, goes to
 * the dashboard. Otherwise shows the reason and lets the user try again.
 * @param {string} reason Short explanation shown to the user.
 * @returns {Promise<boolean>} True if navigating away.
 */
async function recoverFromFailedLogin(reason) {
  setLoginMessage(reason + " Checking whether you are already logged in…");
  if (await isAlreadyLoggedIn()) {
    window.location.assign(afterLoginUrl(BASIC_INFO_URL));
    return true;
  }
  setLoginMessage(reason + " You are not logged in yet. Please try again.", true);
  return false;
}

/**
 * Asks the portal for the dashboard page. If it is served (and not bounced
 * back to the login page), there is a valid session.
 * @returns {Promise<boolean>}
 */
async function isAlreadyLoggedIn() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SESSION_CHECK_TIMEOUT_MS);
  try {
    const response = await fetch(BASIC_INFO_URL, {
      credentials: "same-origin",
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal
    });
    return (
      response.ok &&
      new URL(response.url).pathname.toLowerCase() === BASIC_INFO_PATH
    );
  } catch (err) {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}
