/**
 * Timetable: the table. Builds the empty weekly grid once, then fills the
 * cells from the data.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Cells by key (e.g. "Monday-A", "Monday-G-M"), filled in by ttBuildTable. */
let ttCells = {};

/** Makes a table cell. `key` is where render() finds it again. */
function ttMakeCell(key, { rows = 1, cols = 1, cls = "" } = {}) {
  const td = document.createElement("td");
  if (rows > 1) td.rowSpan = rows;
  if (cols > 1) td.colSpan = cols;
  if (cls) td.className = cls;
  if (key) {
    td.dataset.key = key;
    ttCells[key] = td;
  }
  return td;
}

/** The two rows of one day, following TT_DAY_LAYOUT. */
function ttBuildDayRows(day) {
  const layout = TT_DAY_LAYOUT[day];
  const top = document.createElement("tr");
  const bottom = document.createElement("tr");

  const label = ttMakeCell("", { rows: 2, cls: "tt-head" });
  label.textContent = day.slice(0, 3);
  top.appendChild(label);

  const tall = (slot) => ttMakeCell(day + "-" + slot, { rows: 2 });
  layout.morning.forEach((slot) => top.appendChild(tall(slot)));
  // The 12:00 cell is the "M" one, the 13:00 cell the "B" one
  top.appendChild(ttMakeCell(day + "-" + layout.lunch + "-M", { rows: 2 }));
  top.appendChild(ttMakeCell(day + "-" + layout.lunch + "-B", { rows: 2 }));
  top.appendChild(ttMakeCell(day + "-" + layout.long, { cols: 2 }));
  top.appendChild(tall(layout.evening));
  // Friday has no 18:30 slot but keeps an empty cell so the column lines up
  const gn = ttMakeCell(layout.gn ? day + "-" + layout.gn : "", { rows: 2, cls: "tt-gn tt-muted" });
  top.appendChild(gn);

  layout.below.forEach((slot) => bottom.appendChild(ttMakeCell(day + "-" + slot)));
  return [top, bottom];
}

/**
 * Builds the empty timetable: a header row with the times, then two rows for
 * each day. Resets ttCells. Call render() afterwards to fill it.
 * @returns {HTMLTableElement}
 */
function ttBuildTable() {
  ttCells = {};
  const table = document.createElement("table");
  table.className = "tt-table";
  const body = document.createElement("tbody");

  const header = document.createElement("tr");
  header.className = "tt-header";
  const days = document.createElement("th");
  days.textContent = "Days";
  header.appendChild(days);
  TT_TIMES.forEach((time, i) => {
    const td = document.createElement("td");
    td.textContent = time;
    if (i === TT_TIMES.length - 1) td.className = "tt-gn";
    header.appendChild(td);
  });
  body.appendChild(header);

  TT_DAYS.forEach((day) => body.append(...ttBuildDayRows(day)));
  table.appendChild(body);
  return table;
}

/** Puts the text lines of one filled cell: slot, course number, name. */
function ttFillCell(td, slot, data) {
  td.textContent = "";
  const line = (cls, text) => {
    const div = document.createElement("div");
    div.className = cls;
    div.textContent = text;
    td.appendChild(div);
  };
  if (!data) {
    line("tt-l-slot", slot === "PG" ? "Lunch" : "(" + slot + ")");
    return;
  }
  line("tt-l-slot", "(" + slot + ")");
  line("tt-l-code", data.courseNo);
  line("tt-l-name", data.name);
}

/**
 * Fills every cell from the courses: colour, text, and grey-out for empty
 * slots. The 18:30 column is shown only if one of those slots has a course.
 */
function ttRender() {
  let anyGn = false;

  for (const day of TT_DAYS) {
    const layout = TT_DAY_LAYOUT[day];
    const slots = [...layout.morning, layout.lunch, layout.long, ...layout.below, layout.evening, "PG"];
    if (layout.gn) slots.push(layout.gn);

    for (const slot of slots) {
      const td = ttCells[ttCellKey(day, slot)];
      if (!td) continue;
      const data = ttCellData(slot);
      if (data && TT_GN_SLOTS.includes(slot)) anyGn = true;
      td.style.backgroundColor = TT_SLOT_COLORS[slot];
      td.dataset.slot = slot; // lets the dark theme colour it (see theme/darkCss.js)
      td.classList.toggle("tt-muted", !data);
      ttFillCell(td, slot, data);
    }
  }

  const table = ttEl("table");
  if (table) table.classList.toggle("tt-hide-gn", !anyGn);
}

/**
 * The cell that shows `slot` on `day`. Most slots have one cell. The day's
 * lunch slot and lunch itself ("PG") share the 12:00 ("M") and 13:00 ("B")
 * columns: lunch is at 12:00 and the slot at 13:00.
 * @returns {string} key of the cell, as used by the table builder
 */
function ttCellKey(day, slot) {
  const lunchSlot = TT_DAY_LAYOUT[day].lunch;
  if (slot === "PG") return day + "-" + lunchSlot + "-M";
  if (slot === lunchSlot) return day + "-" + slot + "-B";
  return day + "-" + slot;
}
