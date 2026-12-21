/**
 * Page detection and small helpers shared by the other scripts, including the JSON download button helpers.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// Page detection helpers
// ---------------------------------------------------------------------------

/**
 * Returns the current URL path in lowercase so comparisons are
 * case-insensitive (the portal mixes e.g. "StudentBasicInfo.aspx" and
 * "studentbasicinfo.aspx").
 * @returns {string}
 */
function currentPathLower() {
  return window.location.pathname.toLowerCase();
}

/**
 * True on the site's landing page (workflow.iitm.ac.in without a subpath).
 * @returns {boolean}
 */
function isBaseDomainRoot() {
  const p = currentPathLower();
  return p === "" || p === "/" || p === "/default.aspx" || p === "/index.aspx";
}

/**
 * True on the student login page.
 * @returns {boolean}
 */
function isLoginPage() {
  return LOGIN_PATHS.has(currentPathLower());
}

/**
 * True on the grade info page.
 * @returns {boolean}
 */
function isGradeInfoPage() {
  return currentPathLower() === GRADE_INFO_PATH;
}

/**
 * True on the course registration page.
 * @returns {boolean}
 */
function isRegistrationCoursesPage() {
  return currentPathLower() === REG_COURSES_PATH;
}

/**
 * True on the grade card page.
 * @returns {boolean}
 */
function isGradeCardPage() {
  return currentPathLower() === GRADE_CARD_PATH;
}

/**
 * True on the student basic info page.
 * @returns {boolean}
 */
function isStudentBasicInfoPage() {
  return currentPathLower() === BASIC_INFO_PATH;
}

// ---------------------------------------------------------------------------
// Shared utilities
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Shared UI helpers for the JSON download buttons
// ---------------------------------------------------------------------------

/**
 * Downloads `data` as a pretty-printed JSON file by creating a temporary
 * link to an in-memory file and clicking it.
 * @param {unknown} data Any JSON-serialisable value.
 * @param {string} filename Name of the downloaded file.
 */
function triggerDownload(data, filename) {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Creates a small button in the portal's dark header colour, styled to sit on
 * the right of a widget title bar. Clicks are stopped from reaching the page
 * so the portal's own handlers (e.g. form submission) don't fire.
 * @param {string} id Element id (also used to avoid adding it twice).
 * @param {string} label Button text.
 * @param {() => void} onClickHandler Called when the button is clicked.
 * @returns {HTMLButtonElement}
 */
function createHeaderColorButton(id, label, onClickHandler) {
  const btn = document.createElement("button");
  btn.id = id;
  btn.type = "button";
  btn.textContent = label;
  btn.style.cssText = `
    float: right;
    margin: 4px 8px 0 0;
    padding: 4px 10px;
    font-size: 12px;
    font-weight: 600;
    color: #ffffff;
    background-color: ${BUTTON_COLOR};
    border: 1px solid ${BUTTON_BORDER_COLOR};
    border-radius: 3px;
    cursor: pointer;
  `;
  // Lighter shade on hover
  btn.addEventListener("mouseenter", () => {
    btn.style.backgroundColor = BUTTON_HOVER_COLOR;
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.backgroundColor = BUTTON_COLOR;
  });
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    onClickHandler();
  });
  return btn;
}

/**
 * Adds a button to the title bar of the widget containing `table`. If the
 * table isn't inside a widget, places it just above the grid container.
 * Does nothing if a button with the same id is already on the page.
 * @param {HTMLElement} table The course table.
 * @param {HTMLButtonElement} btn The button to add.
 */
function appendButtonToWidget(table, btn) {
  if (document.getElementById(btn.id)) return;
  const widgetBox = table.closest(".widget-box");
  const widgetTitle = widgetBox ? widgetBox.querySelector(".widget-title") : null;
  if (widgetTitle) {
    widgetTitle.appendChild(btn);
  } else {
    const gridDiv = document.getElementById("ctl00_MainContent_divGrid");
    if (gridDiv && gridDiv.parentNode) {
      gridDiv.parentNode.insertBefore(btn, gridDiv);
    }
  }
}
