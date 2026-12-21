/**
 * Pressing Enter in the login fields clicks the Login button.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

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
