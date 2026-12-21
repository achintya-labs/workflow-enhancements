/**
 * Timetable: the card on the home page. Builds one box (the timetable, with
 * Image and Print buttons in its header) next to the Course Details box (the layout is in
 * page/homeLayoutCss.js), and fills it from the courses on the page.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** The courses the table was last drawn from, so unchanged data is not redrawn. */
let ttDrawnSignature = "";

/** Small helper: an element with a class and text. */
function ttNode(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

/**
 * Builds the timetable card body: just the table (scrolls sideways inside the
 * box on narrow screens).
 */
function ttBuildView() {
  const table = ttBuildTable();
  table.id = "iitm-tt-table";
  const wrap = ttNode("div", "iitm-tt-tablewrap");
  wrap.appendChild(table);
  return wrap;
}

/**
 * A box built like the Course Details box next to it (same classes and
 * header), with the Image and Print buttons in the header bar the same way
 * "Download Slot Data" is.
 */
function ttMakeCard(id, title, content) {
  const box = ttNode("div", "widget-box");
  box.id = id;
  const bar = ttNode("div", "widget-title");
  const icon = ttNode("span", "icon");
  icon.appendChild(ttNode("i", "icon-align-justify"));
  bar.append(icon, ttNode("h5", "", title));
  // Floated right, so the first one added is the rightmost
  bar.append(
    createHeaderColorButton("iitm-tt-print-btn", "Print", ttPrint),
    createHeaderColorButton("iitm-tt-image-btn", "Image", ttDownloadImage)
  );
  const body = ttNode("div", "widget-content");
  body.appendChild(content);
  box.append(bar, body);
  return box;
}

/** Where the card goes: in the row of the Course Details box, on its right. */
function ttInsertCard(card) {
  const grid = document.getElementById(COURSE_GRID_WRAPPER_ID);
  const column = grid && grid.closest("[class*='span']");
  if (column && column.parentElement) {
    column.parentElement.insertBefore(card, column.nextSibling);
    return;
  }
  const container = document.querySelector("#content .container-fluid");
  if (container) container.appendChild(card);
}

/**
 * Adds the timetable card to the home page. Waits until the Course Details
 * table exists. Safe to call repeatedly: it builds the card once, and after
 * that only makes sure the courses have been added.
 */
function applyTimetable() {
  if (!isStudentBasicInfoPage() || !document.head) return;
  if (!document.getElementById(COURSE_GRID_WRAPPER_ID)) return;

  if (!document.getElementById("iitm-timetable")) {
    if (!document.getElementById("iitm-timetable-style")) {
      const style = document.createElement("style");
      style.id = "iitm-timetable-style";
      style.textContent = TIMETABLE_CSS;
      document.head.appendChild(style);
    }

    const card = ttNode("div", "iitm-tt-cards");
    card.id = "iitm-timetable";
    card.appendChild(ttMakeCard("iitm-tt-table-card", "Timetable", ttBuildView()));
    ttInsertCard(card);
    // Earlier versions kept the timetable in local storage; it is not used now
    try {
      localStorage.removeItem(TT_OLD_STORAGE_KEY);
    } catch (e) {
      /* storage not available: nothing to clear */
    }
  }
  // Read the courses from the page and draw, but only when they changed:
  // drawing changes the page, which would otherwise trigger another pass
  if (ttAddCoursesFromPage() > 0 || !ttDrawnSignature) {
    const signature = JSON.stringify(ttState.slots);
    if (signature !== ttDrawnSignature) {
      ttDrawnSignature = signature;
      ttRender();
    }
  }
}
