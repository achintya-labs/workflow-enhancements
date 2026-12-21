/**
 * Page title, favicon and same-tab student portal link.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 0. Title, favicon and same-tab student portal link
// ---------------------------------------------------------------------------

/**
 * Forces the page title to PAGE_TITLE and the favicon to the IITM icon.
 * Rewrites any existing icon links, or adds one if the page has none.
 * Safe to call repeatedly.
 */
function applyTitleAndFavicon() {
  if (document.title !== PAGE_TITLE) {
    document.title = PAGE_TITLE;
  }

  // <head> may not exist yet because the script runs at document_start
  if (!document.head) return;

  // Also update the <title> element directly in case the page rewrites it
  const titleEl = document.head.querySelector("title");
  if (titleEl && titleEl.textContent.trim() !== PAGE_TITLE) {
    titleEl.textContent = PAGE_TITLE;
  }

  // Point every existing icon link at the IITM favicon
  const existingIcons = document.head.querySelectorAll(
    "link[rel~='icon'], link[rel='shortcut icon']"
  );
  existingIcons.forEach((link) => {
    if (link.href !== FAVICON_URL) {
      link.href = FAVICON_URL;
    }
  });

  // No icon link at all: add one (only once, tracked by its id)
  if (existingIcons.length === 0 && !document.getElementById("iitm-custom-favicon")) {
    const link = document.createElement("link");
    link.id = "iitm-custom-favicon";
    link.rel = "icon";
    link.type = "image/x-icon";
    link.href = FAVICON_URL;
    document.head.appendChild(link);
  }
}

/**
 * Landing page only: the "student login" links open the portal in a popup
 * through an inline `popup('...')` handler. This strips the handler and
 * turns them into plain links so they open in the same tab.
 */
function applyBaseDomainPopupOverride() {
  if (!isBaseDomainRoot()) return;

  const links = document.querySelectorAll(
    ".notification-messages .heading a[onclick*='popup('], a[onclick*='workflow.iitm.ac.in/student']"
  );
  links.forEach((a) => {
    // Reuse the URL passed to popup(...) and fall back to the student portal
    const onclickVal = a.getAttribute("onclick") || "";
    const match = onclickVal.match(/popup\(\s*['"]([^'"]+)['"]\s*\)/i);
    const targetUrl = match ? match[1] : "https://workflow.iitm.ac.in/student";

    a.removeAttribute("onclick");
    a.onclick = null;
    a.removeAttribute("target");
    a.setAttribute("href", targetUrl);
  });
}

// Backup for the function above: if a student portal link is clicked before
// it could be rewritten (or is re-created by the page), intercept the click
// in the capture phase and navigate in the current tab.
window.addEventListener(
  "click",
  (e) => {
    if (!isBaseDomainRoot()) return;
    const anchor = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!anchor) return;

    const onclickVal = anchor.getAttribute("onclick") || "";
    const hrefVal = anchor.getAttribute("href") || "";
    if (
      onclickVal.includes("workflow.iitm.ac.in/student") ||
      hrefVal.includes("workflow.iitm.ac.in/student")
    ) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "https://workflow.iitm.ac.in/student";
    }
  },
  true
);

// ---------------------------------------------------------------------------
// Logo link and home page clean-up
// ---------------------------------------------------------------------------

/**
 * Makes the logo in the page header link to the student home page. The
 * portal's own link is broken (it contains a stray "~" in the path).
 * Safe to call repeatedly.
 */
function applyLogoLink() {
  document.querySelectorAll("#header a").forEach((a) => {
    if (a.getAttribute("href") !== BASIC_INFO_URL) {
      a.setAttribute("href", BASIC_INFO_URL);
    }
  });
}

/**
 * Removes the (always empty) Academic Calendar from the student home page.
 * It sits in its own column next to the course details, so the whole column
 * is removed (the course details then share the row with Basic Details, see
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
 * Makes the header logo clickable. The portal's header sits behind the page
 * (negative z-index), so the page covers the logo's link and a normal click
 * never reaches it. This listens for clicks on the whole page and checks
 * whether the click landed where the logo is drawn; if so, it opens the home
 * page. The pointer cursor is shown over the logo too. Register once at
 * startup (not from runAll) so listeners don't pile up.
 */
function setupLogoClick() {
  /** True if the point (x, y) is over the header logo. */
  const overLogo = (x, y) => {
    const img = document.querySelector("#header img");
    if (!img) return false;
    const r = img.getBoundingClientRect();
    return r.width > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  window.addEventListener(
    "click",
    (e) => {
      // Plain left click only, so Ctrl/Shift-click and menus behave normally
      if (e.button !== 0 || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      // Anything the user really clicked (links, buttons, fields) keeps working
      if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea, label")) return;
      if (!overLogo(e.clientX, e.clientY)) return;
      e.preventDefault();
      window.location.assign(BASIC_INFO_URL);
    },
    true
  );

  window.addEventListener(
    "mousemove",
    (e) => {
      const want = overLogo(e.clientX, e.clientY) ? "pointer" : "";
      if (document.documentElement.style.cursor !== want) {
        document.documentElement.style.cursor = want;
      }
    },
    { passive: true }
  );
}

/**
 * Moves the Basic Details box into the row of the Course Details box, as its
 * left half (Course Details on the right), so the two sit side by side (they stack on narrow screens, as
 * the portal's other columns do). The boxes are moved, not copied, so their
 * ids and the portal's scripts are unaffected. Safe to call repeatedly.
 */
function placeBasicDetailsBesideCourses() {
  if (!isStudentBasicInfoPage()) return;
  const basicTable = document.getElementById(BASIC_DETAILS_TABLE_ID);
  const grid = document.getElementById(COURSE_GRID_WRAPPER_ID);
  if (!basicTable || !grid) return;

  const basicBox = basicTable.closest(".widget-box");
  const courseColumn = grid.closest("[class*='span']");
  if (!basicBox || !courseColumn || !courseColumn.parentElement) return;
  // Already moved?
  if (courseColumn.parentElement.contains(basicBox)) return;

  // Course details become the right half of the row
  courseColumn.classList.remove("span12");
  courseColumn.classList.add("span6");

  // New left half holding Basic Details
  const leftColumn = document.createElement("div");
  leftColumn.className = "span6";
  courseColumn.parentElement.insertBefore(leftColumn, courseColumn);
  leftColumn.appendChild(basicBox);
}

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
    style.textContent = `
      /* Basic details: label column and value column */
      #${BASIC_DETAILS_TABLE_ID} {
        display: table !important;
        width: 100% !important;
        white-space: normal !important;
        overflow: visible !important;
      }
      #${BASIC_DETAILS_TABLE_ID} > tbody {
        display: grid !important;
        grid-template-columns: minmax(110px, max-content) 1fr;
        grid-template-rows: repeat(13, minmax(var(--iitm-row-h, 30px), auto));
        grid-auto-flow: column;
      }
      #${BASIC_DETAILS_TABLE_ID} > tbody > tr { display: contents !important; }
      #${BASIC_DETAILS_TABLE_ID} th,
      #${BASIC_DETAILS_TABLE_ID} td {
        box-sizing: border-box;
        /* Vertically centred; at least as high as a course table row, and
           taller when the text wraps onto more lines */
        display: flex;
        align-items: center;
        min-width: 0;
        height: auto !important;
        padding: 4px 14px !important;
        line-height: 1.3;
        white-space: normal !important;
        overflow-wrap: anywhere;
        text-align: left !important;
        border-bottom: 1px solid #d8d8d8;
      }
      /* Labels: bold black text on white, no black background */
      #${BASIC_DETAILS_TABLE_ID} th {
        background: #ffffff !important;
        color: #000000 !important;
        font-weight: 700 !important;
      }
      #${BASIC_DETAILS_TABLE_ID} th span {
        display: block !important;
        min-width: 0;
        height: auto !important;
        color: #000000 !important;
        font-weight: 700 !important;
      }

      /* Phones: the label column gets a share of the width instead of its
         full text width, so long values keep room to wrap */
      @media (max-width: 767px) {
        #${BASIC_DETAILS_TABLE_ID} > tbody { grid-template-columns: minmax(90px, 38%) 1fr; }
      }

      /* Course details: height of the table, not a fixed 378px */
      #${COURSE_GRID_WRAPPER_ID} { height: auto !important; max-height: none !important; }
    `;
    document.head.appendChild(style);
  }

  // One grid row per field, however many the portal shows, each as high as a
  // row of the course table next to it (measured, so it follows the portal)
  const firstRow = table && table.querySelector("tr");
  const tbody = table && table.tBodies[0];
  if (tbody && firstRow && firstRow.cells.length) {
    const rows =
      "repeat(" + firstRow.cells.length + ", minmax(var(--iitm-row-h, 30px), auto))";
    if (tbody.style.gridTemplateRows !== rows) tbody.style.gridTemplateRows = rows;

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
    if (content && margin && parseFloat(margin) < 0) {
      content.style.marginTop = margin;
    }
    bar.style.display = "none";
  }
}
