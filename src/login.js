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
 *  - Fills the captcha input from the captcha text and hides the captcha UI.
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
  if (
    !redirectTriggered &&
    errorText.includes("Already one session currenctly available in this browser")
  ) {
    redirectTriggered = true;
    window.location.replace(BASIC_INFO_URL);
    return;
  }

  const captchaEl = document.getElementById(LOGIN_CAPTCHA_ID);
  const inputEl = document.getElementById(LOGIN_INPUT_ID);
  const dvText = document.getElementById(LOGIN_CAPTCHA_TEXT_DIV);
  const dvValid = document.getElementById(LOGIN_CAPTCHA_VALID_DIV);

  // Copy the captcha text into the input
  if (captchaEl && inputEl) {
    const value = (captchaEl.textContent || "").trim();
    fillAndDispatch(inputEl, value);
  }

  // Hide the captcha UI, since it no longer needs user input
  if (dvText && dvText.style.display !== "none") {
    dvText.style.display = "none";
  }
  if (dvValid && dvValid.style.display !== "none") {
    dvValid.style.display = "none";
  }

  // The refresh button is a submit button, so it would submit the form
  const refreshBtn = document.getElementById(REFRESH_BTN_ID);
  if (refreshBtn && refreshBtn.type === "submit") {
    refreshBtn.type = "button";
  }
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
