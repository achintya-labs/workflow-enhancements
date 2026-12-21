/**
 * JSON download and header-coloured button helpers, used by the export buttons.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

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
    margin: 5px 8px 0 0;
    padding: 2px 8px;
    font-size: 11px;
    font-weight: 600;
    color: #ffffff;
    background-color: var(--iitm-btn, ${BUTTON_COLOR});
    border: 1px solid var(--iitm-btn-border, ${BUTTON_BORDER_COLOR});
    border-radius: 3px;
    cursor: pointer;
  `;
  // Lighter shade on hover. The colours are CSS variables so dark mode can
  // give the buttons its own (see theme/darkCss.js); these are the defaults.
  btn.addEventListener("mouseenter", () => {
    btn.style.backgroundColor = `var(--iitm-btn-hover, ${BUTTON_HOVER_COLOR})`;
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.backgroundColor = `var(--iitm-btn, ${BUTTON_COLOR})`;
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
