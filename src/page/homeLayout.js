/**
 * Home page layout: the Basic Details table as two side-by-side tables with the
 * same row height as the course table, and the white content panel reaching the footer.
 * The CSS is in homeLayoutCss.js.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Student home page layout (added once, only on that page):
 *  - Basic Details: the portal shows a header row and a value row with 13
 *    columns. Turned into two columns (bold black label on white, value) by making the table body
 *    a grid that fills down the first column, then the second. The table's
 *    markup is untouched, so the portal's scripts and the JSON export are
 *    unaffected. Each row is at least as high as a row of the course table
 *    and grows when the text wraps.
 *  - Course Details: the grid sits in a box with a fixed height of 378px; it
 *    now takes the height of the table.
 */
function applyHomePageLayout() {
  if (!isStudentBasicInfoPage() || !document.head) return;

  const table = document.getElementById(BASIC_DETAILS_TABLE_ID);

  if (!document.getElementById("home-layout-style")) {
    const style = document.createElement("style");
    style.id = "home-layout-style";
    style.textContent = HOME_LAYOUT_CSS;
    document.head.appendChild(style);
  }

  // The fields are shown as two tables side by side (label, value, label,
  // value): the first half of the fields on the left, the rest on the right.
  // Each cell gets its place in CSS variables (the phone layout uses a single
  // table instead). Each row is as high as a row of the course table (measured,
  // so it follows the portal).
  const rows = table && table.rows;
  const tbody = table && table.tBodies[0];
  if (tbody && rows && rows.length >= 2 && rows[0].cells.length) {
    const count = rows[0].cells.length;
    const half = Math.ceil(count / 2);
    const place = (cell, i, offset) => {
      const values = {
        "--iitm-r": (i % half) + 1,
        "--iitm-c": (i < half ? 1 : 3) + offset,
        "--iitm-r1": i + 1,
        "--iitm-c1": 1 + offset,
      };
      for (const name in values) {
        if (cell.style.getPropertyValue(name) !== String(values[name])) {
          cell.style.setProperty(name, values[name]);
        }
      }
    };
    for (let i = 0; i < count; i++) {
      if (rows[0].cells[i]) place(rows[0].cells[i], i, 0);
      if (rows[1].cells[i]) place(rows[1].cells[i], i, 1);
    }
    tbody.style.gridTemplateRows = ""; // set by CSS from the variables below
    const vars = { "--iitm-half": half, "--iitm-all": count };
    for (const name in vars) {
      if (tbody.style.getPropertyValue(name) !== String(vars[name])) {
        tbody.style.setProperty(name, vars[name]);
      }
    }

    const courseRow = document.querySelector(
      "#" + SHARED_GRID_TABLE_ID + " tbody tr"
    );
    const height = courseRow ? courseRow.getBoundingClientRect().height : 0;
    if (height > 0) {
      const value = Math.round(height * 100) / 100 + "px";
      if (tbody.style.getPropertyValue("--iitm-row-h") !== value) {
        tbody.style.setProperty("--iitm-row-h", value);
      }
    }
  }
}

/**
 * Stretches the page's content area (the light panel) down to the footer when
 * the page is short, so the dark background doesn't show below it. Sets a
 * minimum height equal to the space between the top of the panel and the
 * footer bar (the 40px the footer reserves at the bottom of the page), so a
 * short page doesn't get a scrollbar. Longer pages are unaffected. Called on
 * every page change and when the window is resized.
 */
function extendContentToBottom() {
  const content = document.getElementById("content");
  if (!content) return;
  // Position of the panel's top edge in the page, whatever the scroll position
  const top = content.getBoundingClientRect().top + window.scrollY;
  const height = Math.max(0, Math.round(window.innerHeight - top - 40));
  const value = height + "px";
  // border-box so the panel's own bottom padding counts towards the height
  if (content.style.boxSizing !== "border-box") content.style.boxSizing = "border-box";
  if (content.style.minHeight !== value) content.style.minHeight = value;
}
