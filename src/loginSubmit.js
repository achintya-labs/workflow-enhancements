/**
 * Login submission with fetch().
 *
 * The portal's login can take a very long time, and the browser's normal form
 * submit leaves you on a blank, loading page that ends in a timeout error. This
 * file sends the login with fetch() instead, so the login page stays open and
 * can show progress, allow cancelling, and recover when the request fails.
 *
 * It never retries the login by itself: if the request fails it checks whether
 * the login went through anyway, and if not, unlocks the form for another try.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 5. Login page: submit with fetch()
// ---------------------------------------------------------------------------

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
      window.location.assign(response.url);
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
    window.location.assign(BASIC_INFO_URL);
    return true;
  }

  const errorText = (
    (doc.getElementById(LOGIN_LABEL_ERROR_ID) || {}).textContent ||
    (doc.getElementById(LOGIN_ERROR_ID) || {}).textContent ||
    ""
  ).trim();

  if (errorText.includes(SESSION_ERROR_TEXT)) {
    redirectTriggered = true;
    window.location.assign(BASIC_INFO_URL);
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
    window.location.assign(BASIC_INFO_URL);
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

// ---------------------------------------------------------------------------
// Progress display
// ---------------------------------------------------------------------------

/**
 * Shows that a login is running: locks the Login button, adds a Cancel
 * button and shows a counter of the seconds waited.
 * @param {HTMLElement} submitter The Login button.
 * @param {AbortController} controller Aborted when Cancel is clicked.
 * @returns {{cancelled: boolean, stop: () => void}} `cancelled` becomes true
 *   if the user cancelled; `stop()` restores the form.
 */
function startLoginProgress(submitter, controller) {
  const originalLabel = submitter.value;
  const started = Date.now();
  const state = { cancelled: false, stop: () => {} };

  submitter.disabled = true;
  submitter.value = "Logging in…";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn";
  cancelBtn.textContent = "Cancel";
  cancelBtn.style.marginLeft = "8px";
  cancelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    state.cancelled = true;
    controller.abort();
  });
  submitter.insertAdjacentElement("afterend", cancelBtn);

  const update = () => {
    const seconds = Math.round((Date.now() - started) / 1000);
    setLoginMessage(
      "Logging in… " + seconds + "s. The portal can be slow, please wait."
    );
  };
  update();
  const intervalId = setInterval(update, 1000);

  state.stop = () => {
    clearInterval(intervalId);
    cancelBtn.remove();
    submitter.disabled = false;
    submitter.value = originalLabel;
  };
  return state;
}

/**
 * Writes a message into the portal's own error area (created next to the
 * Login button if the page doesn't have one). Shown as a bold, square box:
 * white for progress messages, light red for errors.
 * @param {string} message
 * @param {boolean} [isError=false] True for a failure message (red box).
 */
function setLoginMessage(message, isError = false) {
  let area = document.getElementById(LOGIN_ERROR_ID);
  if (!area) {
    const loginBtn = document.getElementById(LOGIN_BTN_ID);
    if (!loginBtn) return;
    area = document.createElement("div");
    area.id = LOGIN_ERROR_ID;
    loginBtn.insertAdjacentElement("afterend", area);
  }
  area.textContent = message;
  // Square, flat box with dark text on a light fill: readable on both the
  // cyan (desktop) and dark (tablet/phone) login backgrounds
  area.style.cssText = `
    display: inline-block;
    max-width: 90%;
    margin: 10px auto 0;
    padding: 5px 10px;
    border: 1px solid ${isError ? "#e8908a" : "#cfd8dc"};
    border-radius: 0;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
    color: ${isError ? "#a3231a" : BUTTON_COLOR};
    background-color: ${isError ? "#fde4e2" : "#ffffff"};
  `;
}
