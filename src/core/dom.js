/**
 * Small DOM helpers shared by the other scripts.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Sets an input's value and fires `input` and `change` events so the
 * page's own scripts notice the change. Does nothing if the element or value
 * is missing, or if the value is already set (avoids event loops when called
 * repeatedly from the MutationObserver).
 * @param {HTMLInputElement | null} inputEl
 * @param {string} value
 */
function fillAndDispatch(inputEl, value) {
  if (!inputEl || !value) return;
  if (inputEl.value !== value) {
    inputEl.value = value;
    inputEl.dispatchEvent(new Event("input", { bubbles: true }));
    inputEl.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

/**
 * Returns a table cell's text with non-breaking spaces turned into normal
 * spaces and surrounding whitespace removed.
 * @param {HTMLTableCellElement} td
 * @returns {string}
 */
function cleanCellText(td) {
  return (td.textContent || "").replace(/\u00a0/g, " ").trim();
}
