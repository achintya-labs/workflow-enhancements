/**
 * Registration page captcha autofill.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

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
