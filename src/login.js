/**
 * Login and registration page captcha handling, active-session redirect and Enter-to-login.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 2. Login page: captcha autofill and active-session redirect
// ---------------------------------------------------------------------------

/**
 * Login page only (/student/ and /student/Authenticate.aspx).
 *  - If the page reports an already-active session, goes to the student
 *    basic info page (once) instead of staying on the error.
 *  - Hides the captcha UI and keeps its fields filled with random matching text.
 *  - Removes the useless "Remember me" checkbox.
 *  - Turns the "refresh captcha" button into a non-submitting button so it
 *    can't be triggered by accident.
 */
function applyLoginModifications() {
  if (!isLoginPage()) return;

  // The session error can appear in either of two elements
  const errorContainer = document.getElementById("updateProgressButton");
  const lblError = document.getElementById("lblError");
  const errorText = (
    (lblError && lblError.textContent) ||
    (errorContainer && errorContainer.textContent) ||
    ""
  ).trim();

  // The message text (including its typo) is the portal's own wording
  if (!redirectTriggered && errorText.includes(SESSION_ERROR_TEXT)) {
    redirectTriggered = true;
    window.location.replace(BASIC_INFO_URL);
    return;
  }

  // The captcha is never shown: keep its fields filled so the portal's
  // "required" check passes, and keep it hidden
  fillLoginCaptcha();
  hideLoginCaptcha();
  removeRememberMe();

  // The refresh button is a submit button, so it would submit the form
  const refreshBtn = document.getElementById(REFRESH_BTN_ID);
  if (refreshBtn && refreshBtn.type === "submit") {
    refreshBtn.type = "button";
  }
}

/**
 * Removes the "Remember me" checkbox and its label from the login form. It
 * does nothing on the portal, so it is only clutter. Safe to call repeatedly.
 */
function removeRememberMe() {
  const checkbox = document.getElementById(LOGIN_REMEMBER_ID);
  if (!checkbox) return;
  // The checkbox and its label sit together in a left-aligned group
  const group = checkbox.closest(".pull-left") || checkbox.parentElement;
  group.remove();
}

/**
 * Returns a random text of letters and digits, used in place of the captcha.
 * The login captcha is made by the page itself and the server only checks that
 * the two captcha fields match, so any text works as long as both agree.
 * @param {number} [length=7] Number of characters.
 * @returns {string}
 */
function randomCaptchaText(length = 7) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const randoms = new Uint32Array(length);
  crypto.getRandomValues(randoms);
  let text = "";
  for (let i = 0; i < length; i++) text += chars[randoms[i] % chars.length];
  return text;
}

/**
 * Makes sure the login page's two captcha fields hold the same non-empty text,
 * since the portal's own check rejects an empty captcha before submitting.
 * Does nothing if they already match (safe to call repeatedly).
 */
function fillLoginCaptcha() {
  const inputEl = document.getElementById(LOGIN_INPUT_ID);
  const hiddenEl = document.getElementById(LOGIN_CAPTCHA_HIDDEN_ID);
  if (!inputEl) return;
  if (inputEl.value && hiddenEl && inputEl.value === hiddenEl.value) return;
  const text = randomCaptchaText();
  fillAndDispatch(inputEl, text);
  if (hiddenEl) hiddenEl.value = text;
}

/**
 * Hides the captcha display and input with a style rule marked !important, so
 * the portal's own scripts can't bring it back by changing inline styles. The
 * elements stay in the page because the portal's validators look them up by id.
 */
function hideLoginCaptcha() {
  if (document.getElementById("login-captcha-hide-style")) return;
  const style = document.createElement("style");
  style.id = "login-captcha-hide-style";
  style.textContent =
    "#" + LOGIN_CAPTCHA_TEXT_DIV + ", #" + LOGIN_CAPTCHA_VALID_DIV +
    " { display: none !important; }";
  (document.head || document.documentElement).appendChild(style);
}

// ---------------------------------------------------------------------------
// 3. Login page: Enter key logs in
// ---------------------------------------------------------------------------

/**
 * Fixes the Enter key on the login page. By default it triggers the
 * "refresh captcha" button. Pressing Enter in the username, password or
 * captcha field now clicks Login instead.
 */
function setupEnterKeyHandler() {
  window.addEventListener(
    "keydown",
    (e) => {
      if (!isLoginPage()) return;
      if (e.key === "Enter") {
        const target = e.target;
        if (
          target &&
          (target.id === "txtUserName" ||
            target.id === "txtPassword" ||
            target.id === LOGIN_INPUT_ID)
        ) {
          e.preventDefault();
          e.stopPropagation();

          // Make sure the captcha is filled in before submitting
          applyLoginModifications();
          const loginBtn = document.getElementById(LOGIN_BTN_ID);
          if (loginBtn) {
            loginBtn.click();
          }
        }
      }
    },
    true
  );
}

// ---------------------------------------------------------------------------
// 4. Registration page: captcha autofill
// ---------------------------------------------------------------------------

/**
 * Course registration page only (/student/RegistrationCoursesNew.aspx).
 * Fills the captcha input from the captcha text and hides the captcha block.
 */
function applyRegistrationCaptchaModifications() {
  if (!isRegistrationCoursesPage()) return;

  const captchaEl = document.getElementById(REG_CAPTCHA_ID);
  const inputEl = document.getElementById(REG_INPUT_ID);
  const captchaDiv = document.getElementById(REG_CAPTCHA_DIV);

  if (captchaEl && inputEl) {
    const value = (captchaEl.textContent || "").trim();
    fillAndDispatch(inputEl, value);
  }

  if (captchaDiv && captchaDiv.style.display !== "none") {
    captchaDiv.style.display = "none";
  }
}
