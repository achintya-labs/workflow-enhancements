/**
 * Side menu organisation: entries grouped under headings, a filter box above
 * the list, and a tooltip with the name on every entry (the collapsed tablet
 * rail shows icons only).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Entries kept at the top, outside any group (by the id of their <li>). */
const MENU_TOP_IDS = [CURRENT_REGISTRATION_ITEM_ID, "ctl00_UlTaskStatus"];

/** Entry shown last, in the "Other" group. */
const MENU_LAST_ID = "ctl00_UIMobilevaliation";

/** Menu groups: a heading and the ids of the entries under it, in order. */
const MENU_GROUPS = [
  { name: "Academics", ids: [
    "ctl00_UlGradeInfoLink", "ctl00_UIGradecardDetails", "ctl00_UlCourseRegistration",
    "ctl00_UlCourseRegistration1", "ctl00_UlAddDrop", "ctl00_UladdOrDropCourse",
    "ctl00_UlElectivePreferences", "ctl00_UlTransferCredit", "ctl00_UlUpdtProgramStream",
    "ctl00_UlStudentLeaveRequest"
  ],
  // Registration entries the portal switches on only at some times: whatever
  // id they come with, they belong here
  match: /registration|add\s*\/?\s*drop/i },
  { name: "Exams", ids: ["ctl00_UlReExam", "ctl00_ULSupplementaryExamNew"] },
  { name: "Fees and Payments", ids: [
    "ctl00_UlPaymentHistory", "ctl00_UIFeeRefund", "ctl00_ulStudentReimbursement",
    "ctl00_UIStudentpayroll", "ctl00_UlTADA", "ctl00_UlBankAccountNumber",
    "ctl00_UlScholarship", "ctl00_UlScholarshiphistory", "ctl00_UlScholarshipDeclarations",
    "ctl00_UIStudentIARRequest"
  ] },
  { name: "Campus", ids: [
    "ctl00_UlztypeFlats", "ctl00_UlResidency", "ctl00_UlGymkhana",
    "ctl00_UIPaymentReport", "ctl00_UlAdhocRec"
  ] },
  { name: "Documents", ids: ["ctl00_UlDocumentUpload", "ctl00_UlDocumentView"] },
  { name: "Help", ids: ["ctl00_UlStudentTicket"] }
];

/** Class of the non-clickable group headings, and of entries hidden by the filter. */
const MENU_HEADING_CLASS = "iitm-menu-heading";
const MENU_FILTERED_CLASS = "iitm-filtered";
const MENU_FILTER_BOX_ID = "iitm-menu-filter-box";

/** Adds (once) the styles for headings and the filter box. */
function applyMenuGroupStyle() {
  if (document.getElementById("iitm-menu-groups-style")) return;
  const style = document.createElement("style");
  style.id = "iitm-menu-groups-style";
  style.textContent = `
    #sidebar > ul > li.${MENU_HEADING_CLASS},
    #sidebar > ul > li.${MENU_HEADING_CLASS}:hover {
      padding: 12px 15px 4px !important;
      border: 0 !important;
      background: transparent !important;
      color: #8b949c;
      font-size: 10px;
      font-weight: bold;
      letter-spacing: 1px;
      text-transform: uppercase;
      cursor: default !important;
      pointer-events: none;
    }
    #sidebar li.${MENU_FILTERED_CLASS} { display: none !important; }
    #${MENU_FILTER_BOX_ID} { padding: 8px 10px; }
    #${MENU_FILTER_BOX_ID} input {
      width: 100%;
      box-sizing: border-box;
      height: auto;
      margin: 0;
      padding: 5px 8px;
      font-size: 12px;
      color: #ffffff;
      background: #1f262d;
      border: 1px solid #4a545e;
      border-radius: 4px;
    }
    /* Tablet rail: collapsed it is icons only, so no headings or filter */
    @media (min-width: 768px) and (max-width: 970px) {
      #sidebar:not(.iitm-menu-open) .${MENU_HEADING_CLASS},
      #sidebar:not(.iitm-menu-open) #${MENU_FILTER_BOX_ID} { display: none !important; }
    }
    /* Phones: the list is hidden until the button is tapped */
    @media (max-width: 767px) {
      #sidebar:not(.iitm-menu-open) #${MENU_FILTER_BOX_ID} { display: none !important; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

/**
 * Puts the entries in group order with a heading before each group. Entries
 * the portal adds that are not listed here go in "Other", before the entry
 * that is always last. Only moves things that are out of place, so it is safe
 * to call repeatedly (the page observer calls it after every change).
 */
function organizeMenu() {
  const list = document.querySelector("#sidebar > ul");
  if (!list) return;
  applyMenuGroupStyle();

  const entries = Array.from(list.children).filter(
    (el) => el.tagName === "LI" && !el.classList.contains(MENU_HEADING_CLASS)
  );
  const byId = new Map(entries.map((el) => [el.id, el]));
  const placed = new Set();
  const take = (id) => {
    const el = byId.get(id);
    if (el && !placed.has(el)) {
      placed.add(el);
      return el;
    }
    return null;
  };
  const heading = (name) => {
    let h = Array.from(list.children).find(
      (el) => el.classList.contains(MENU_HEADING_CLASS) && el.dataset.group === name
    );
    if (!h) {
      h = document.createElement("li");
      h.className = MENU_HEADING_CLASS;
      h.dataset.group = name;
      h.textContent = name;
    }
    return h;
  };

  // Entries not listed by id but whose name fits a group (see `match` above)
  const unlisted = (group) => entries.filter(
    (el) => !placed.has(el) && el.id !== MENU_LAST_ID && group.match &&
      group.match.test((el.textContent || "").replace(/\s+/g, " "))
  );

  const wanted = [];
  MENU_TOP_IDS.forEach((id) => { const el = take(id); if (el) wanted.push(el); });
  for (const group of MENU_GROUPS) {
    const members = group.ids.map(take).filter(Boolean);
    for (const el of unlisted(group)) {
      placed.add(el);
      members.push(el);
    }
    if (members.length) wanted.push(heading(group.name), ...members);
  }
  const last = take(MENU_LAST_ID);
  const others = entries.filter((el) => !placed.has(el));
  if (others.length || last) {
    wanted.push(heading("Other"), ...others);
    if (last) wanted.push(last);
  }

  // Apply the order, touching only what is out of place
  wanted.forEach((el, i) => {
    if (list.children[i] !== el) list.insertBefore(el, list.children[i] || null);
  });
  // Headings of groups that no longer exist
  for (const el of Array.from(list.children)) {
    if (el.classList.contains(MENU_HEADING_CLASS) && !wanted.includes(el)) el.remove();
  }
  updateMenuHeadings();
}

/** Hides a group heading when none of its entries is visible. */
function updateMenuHeadings() {
  const list = document.querySelector("#sidebar > ul");
  if (!list) return;
  let current = null;
  let anyVisible = false;
  const finish = () => {
    if (!current) return;
    // style.display, not the hidden attribute: the theme sets display on every <li>
    const value = anyVisible ? "" : "none";
    if (current.style.display !== value) current.style.display = value;
  };
  for (const el of Array.from(list.children)) {
    if (el.classList.contains(MENU_HEADING_CLASS)) {
      finish();
      current = el;
      anyVisible = false;
    } else if (el.style.display !== "none" && !el.classList.contains(MENU_FILTERED_CLASS)) {
      anyVisible = true;
    }
  }
  finish();
}

/** Adds the filter box above the menu list (once per menu). */
function addMenuFilter() {
  const sidebar = document.getElementById("sidebar");
  const list = document.querySelector("#sidebar > ul");
  if (!sidebar || !list || document.getElementById(MENU_FILTER_BOX_ID)) return;

  const box = document.createElement("div");
  box.id = MENU_FILTER_BOX_ID;
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = "Filter menu";
  input.setAttribute("aria-label", "Filter menu");
  input.autocomplete = "off";
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    for (const li of list.children) {
      if (li.classList.contains(MENU_HEADING_CLASS)) continue;
      const text = (li.textContent || "").replace(/\s+/g, " ").toLowerCase();
      li.classList.toggle(MENU_FILTERED_CLASS, query !== "" && !text.includes(query));
    }
    updateMenuHeadings();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      input.value = "";
      input.dispatchEvent(new Event("input"));
    }
  });
  box.appendChild(input);
  sidebar.insertBefore(box, list);
}

/**
 * Gives every menu link a tooltip and an accessible name (its text), so the
 * icon-only tablet rail can be understood. Safe to call repeatedly.
 */
function labelMenuLinks() {
  const sidebar = document.getElementById("sidebar");
  if (sidebar) wrapBareMenuLabels(sidebar);
  for (const link of document.querySelectorAll("#sidebar > ul > li > a")) {
    const text = (link.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    if (link.title !== text) link.title = text;
    if (link.getAttribute("aria-label") !== text) link.setAttribute("aria-label", text);
  }
}

/**
 * Pages whose menu entry is a script link (a postback, not an address), so it
 * cannot be matched by address: the entry is found by its name instead, and
 * the name is used for the title even when the menu does not show the entry.
 */
const MENU_PAGE_ALIASES = {
  "/student/courseregistration.aspx": { pattern: /course\s*registration/i, title: "Course Registration" },
  "/student/adddropcourses.aspx": { pattern: /add\s*\/?\s*drop/i, title: "Add/Drop Courses" }
};

/** @returns {{pattern: RegExp, title: string}|undefined} alias for this page */
function currentPageAlias() {
  return MENU_PAGE_ALIASES[currentPathLower()];
}

/**
 * Text of the menu entry for the open page (e.g. "Payment History"), or ""
 * when the page has no entry. The entry is marked by highlightCurrentMenuItem.
 * @returns {string}
 */
function currentMenuLabel() {
  const link = document.querySelector("#sidebar > ul > li.iitm-current > a");
  if (link) return (link.textContent || "").replace(/\s+/g, " ").trim();
  const alias = currentPageAlias();
  return alias && document.getElementById("sidebar") ? alias.title : "";
}
