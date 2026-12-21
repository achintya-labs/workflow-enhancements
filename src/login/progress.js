/**
 * Login progress and status messages: the locked button, the Cancel button,
 * the seconds counter and the error box.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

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
