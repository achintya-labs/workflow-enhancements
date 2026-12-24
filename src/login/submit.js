/**
 * Login submission with fetch().
 *
 * The portal's login can take a very long time, and the browser's normal form
 * submit leaves you on a blank, loading page that ends in a timeout error. The
 * login is sent with fetch() instead, so the login page stays open and shows
 * progress. It never retries by itself.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** True while a login request is running (blocks a second submit). */
let loginInFlight = false;

/**
 * Registers the form submit listener (call once at startup).
 *
 * Runs after the portal's own submit handling, so if the portal's validators
 * rejected the form (empty username/password) the event is already cancelled
 * and nothing happens here. Only submits made by the Login button are taken
 * over. Anything unexpected falls back to the normal browser submit.
 */
function setupLoginSubmitHandler() {
  document.addEventListener("submit", (e) => {
    if (!isLoginPage()) return;
    if (e.defaultPrevented) return; // portal validation failed
    if (typeof fetch !== "function") return; // fall back to a normal submit

    const form = e.target;
    const submitter = e.submitter;
    if (!form || form.id !== LOGIN_FORM_ID) return;
    if (!submitter || submitter.id !== LOGIN_BTN_ID) return;

    // Take over: stop the browser's own navigation
    e.preventDefault();
    if (loginInFlight) return; // already logging in, ignore extra clicks

    // Never send a blank (or spaces-only) username or password
    if (!hasLoginCredentials(form)) return;
    submitLoginWithFetch(form, submitter);
  });
}

/**
 * Checks that both the username and the password have been filled in. If not,
 * shows an error and moves the cursor to the empty field.
 * @param {HTMLFormElement} form The login form.
 * @returns {boolean} True if both are filled in.
 */
function hasLoginCredentials(form) {
  const userEl = form.elements["txtUserName"];
  const passEl = form.elements["txtPassword"];
  const missing =
    !userEl || !userEl.value.trim()
      ? userEl
      : !passEl || !passEl.value.trim()
        ? passEl
        : null;
  if (!missing) return true;
  setLoginMessage(
    missing === userEl
      ? "Please enter your username."
      : "Please enter your password.",
    true
  );
  missing.focus();
  return false;
}

/**
 * Sends the login form and handles the result:
 *  - logged in (redirected away from the login page) -> go there
 *  - the portal reports an open session -> go to the dashboard
 *  - the portal reports an error (e.g. wrong password) -> show it, unlock form
 *  - network error, timeout or server error -> check if the login went
 *    through anyway, otherwise show an error and unlock the form
 *  - cancelled by the user -> unlock the form
 * @param {HTMLFormElement} form The login form.
 * @param {HTMLElement} submitter The Login button that was used.
 */
async function submitLoginWithFetch(form, submitter) {
  loginInFlight = true;
  const controller = new AbortController();

  // Same data the browser would send: every field plus the Login button itself
  // (without Login=Login the server doesn't treat the request as a login click).
  // Built before the progress display, which changes the button's label.
  const data = new FormData(form);
  if (submitter.name && !data.has(submitter.name)) {
    data.append(submitter.name, submitter.value);
  }
  // Captcha: the same fresh random text in both fields the server compares
  const captchaText = randomCaptchaText();
  data.set(LOGIN_INPUT_ID, captchaText);
  data.set(LOGIN_CAPTCHA_HIDDEN_ID, captchaText);
  const body = new URLSearchParams(data);

  const progress = startLoginProgress(submitter, controller);
  // Navigating away keeps the "Logging in..." state until the new page loads
  let leaving = false;

  const timeoutId = setTimeout(() => controller.abort(), LOGIN_REQUEST_TIMEOUT_MS);

  try {
    let response;
    try {
      response = await fetch(form.action, {
        method: "POST",
        body,
        credentials: "same-origin",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal
      });
    } catch (err) {
      if (progress.cancelled) {
        setLoginMessage("Login cancelled.");
      } else {
        leaving = await recoverFromFailedLogin(
          "The portal did not respond in time."
        );
      }
      return;
    }

    // Server errors (e.g. 502/504 from a busy gateway)
    if (!response.ok) {
      leaving = await recoverFromFailedLogin(
        "The portal returned an error (" + response.status + ")."
      );
      return;
    }

    // Logged in: the server redirected away from the login page
    if (!LOGIN_PATHS.has(new URL(response.url).pathname.toLowerCase())) {
      leaving = true;
      window.location.assign(afterLoginUrl(response.url));
      return;
    }

    // Still on the login page: read the portal's message from the response
    let html;
    try {
      html = await response.text();
    } catch (err) {
      leaving = await recoverFromFailedLogin("The portal's reply was cut off.");
      return;
    }
    leaving = handleLoginPageResponse(html, form);
  } finally {
    clearTimeout(timeoutId);
    if (!leaving) {
      progress.stop();
      loginInFlight = false;
    }
  }
}
