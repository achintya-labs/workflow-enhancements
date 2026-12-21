/**
 * Home page (StudentBasicInfo.aspx) content changes: removes the academic
 * calendar and the Home breadcrumb, and puts Basic Details above Course Details.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Removes the (always empty) Academic Calendar from the student home page.
 * It sits in its own column next to the course details, so the whole column
 * is removed (the course details then fill the row, see
 * placeBasicDetailsBesideCourses). Safe to call repeatedly.
 */
function removeAcademicCalendar() {
  const table = document.getElementById(CALENDAR_TABLE_ID);
  if (!table) return;

  const widget = table.closest(".widget-box");
  if (!widget) return;
  const column = widget.parentElement;
  const row = column ? column.parentElement : null;

  // Remove the whole column if the calendar is all it holds
  if (column && row && column.children.length === 1) {
    column.remove();
  } else {
    widget.remove();
  }
}

/**
 * Puts the Basic Details box on its own, above the row that holds the Course
 * Details (and the timetable card, see timetable/timetablePanel.js). The row
 * is marked so the home layout CSS can lay its boxes side by side. The boxes
 * are moved, not copied, so their ids and the portal's scripts are
 * unaffected. Safe to call repeatedly.
 */
function placeBasicDetailsBesideCourses() {
  if (!isStudentBasicInfoPage()) return;
  const basicTable = document.getElementById(BASIC_DETAILS_TABLE_ID);
  const grid = document.getElementById(COURSE_GRID_WRAPPER_ID);
  if (!basicTable || !grid) return;

  const basicBox = basicTable.closest(".widget-box");
  const courseColumn = grid.closest("[class*='span']");
  const row = courseColumn && courseColumn.parentElement;
  if (!basicBox || !row || !row.parentElement) return;

  row.classList.add("iitm-home-row");
  // Already above the row?
  if (basicBox.nextElementSibling === row) return;

  // Basic Details may sit in a column of this row: take it out and drop the
  // column if it is left empty, then put the box above the row
  const oldColumn = basicBox.parentElement;
  row.parentElement.insertBefore(basicBox, row);
  if (oldColumn !== row.parentElement && oldColumn.parentElement === row && !oldColumn.children.length) {
    oldColumn.remove();
  }
}

/**
 * Removes the "Home" breadcrumb link from the top of every page (the logo
 * already goes home). The bar around it is hidden too, but only if nothing
 * else is in it, since some pages may put a page title there. Safe to call
 * repeatedly.
 */
function removeHomeButton() {
  const breadcrumb = document.getElementById("breadcrumb");
  if (breadcrumb) breadcrumb.remove();

  const bar = document.getElementById("content-header");
  if (
    bar &&
    bar.style.display !== "none" &&
    bar.children.length === 0 &&
    !bar.textContent.trim()
  ) {
    // The theme gives the bar a negative top margin (-38px) that pulls the
    // whole content panel up under the top bar. Hiding the bar would lose it
    // and leave a dark gap, so the panel takes the margin over.
    const content = document.getElementById("content");
    const margin = getComputedStyle(bar).marginTop;
    // Desktop only: on tablets and phones the top bar sits above the page and
    // the panel must start below it, or the page title is hidden behind it.
    if (content && margin && parseFloat(margin) < 0 && !document.getElementById("iitm-content-pull")) {
      const style = document.createElement("style");
      style.id = "iitm-content-pull";
      style.textContent = "@media (min-width: 971px) { #content { margin-top: " + margin + " !important; } }";
      document.head.appendChild(style);
    }
    bar.style.display = "none";
  }
}
