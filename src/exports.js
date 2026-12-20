/**
 * JSON export buttons for the grade info and student basic info pages.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 5. Grade info page: JSON export
// ---------------------------------------------------------------------------

/**
 * Converts a course category (e.g. "Science", "S") to a single capital
 * letter: S, E, C, M, H, P or G. Unknown categories become "G" (general).
 * @param {string} rawCategory Category text from the table.
 * @returns {string}
 */
function toSingleLetterCategory(rawCategory) {
  const cat = (rawCategory || "").trim().toLowerCase();
  if (cat === "s" || cat.startsWith("science")) return "S";
  if (cat === "e" || cat.startsWith("engineering")) return "E";
  if (cat === "c" || cat.startsWith("computing")) return "C";
  if (cat === "m" || cat.startsWith("management")) return "M";
  if (cat === "h" || cat.startsWith("humanities")) return "H";
  if (cat === "p" || cat.startsWith("professional")) return "P";
  if (cat === "g" || cat.startsWith("general")) return "G";
  return cat.length === 1 ? cat.toUpperCase() : "G";
}

/**
 * Reads the course table on the grade info page into a list of courses.
 * Courses with grades U, I or W are left out. Rows without a course code
 * and rows with too few columns are skipped.
 * @param {boolean} includeGrades Whether to add each course's grade.
 * @returns {{code: string, name: string, credits: number, category: string,
 *            semester: string, grade?: string}[]}
 */
function extractGradeInfoJson(includeGrades) {
  const table = document.getElementById(SHARED_GRID_TABLE_ID);
  if (!table) return [];

  // Grades that don't count as a completed course
  const excludedGrades = new Set(["U", "I", "W"]);
  const rows = table.querySelectorAll("tbody > tr");
  const courses = [];

  rows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    if (cells.length < 7) return;

    // Column layout: 0 code, 1 name, 2 semester, 3 category,
    // 5 credits, 6 grade (column 4 is not used)
    const code = cleanCellText(cells[0]).replace(/\s+/g, "").toUpperCase();
    const name = cleanCellText(cells[1]).replace(/\s+/g, " ");
    const semester = cleanCellText(cells[2]);
    const category = toSingleLetterCategory(cleanCellText(cells[3]));
    const credits = parseInt(cleanCellText(cells[5]), 10) || 0;
    const grade = cleanCellText(cells[6]).toUpperCase();

    if (!code) return;

    if (grade && excludedGrades.has(grade)) {
      return;
    }

    const item = {
      code,
      name,
      credits,
      category,
      semester
    };

    if (includeGrades) {
      item.grade = grade;
    }

    courses.push(item);
  });

  return courses;
}

/**
 * Grade info page only. Adds two buttons above the course table:
 * "JSON (without grades)" and "JSON (with grades)". Each downloads the
 * courses as a JSON file.
 */
function injectGradeInfoButtons() {
  if (!isGradeInfoPage()) return;

  const table = document.getElementById(SHARED_GRID_TABLE_ID);
  if (!table) return;

  const btnWithout = createHeaderColorButton(
    "iitm-download-grades-without-btn",
    "JSON (without grades)",
    () => {
      const data = extractGradeInfoJson(false);
      triggerDownload(data, "courses_without_grades.json");
    }
  );

  const btnWith = createHeaderColorButton(
    "iitm-download-grades-with-btn",
    "JSON (with grades)",
    () => {
      const data = extractGradeInfoJson(true);
      triggerDownload(data, "courses_with_grades.json");
    }
  );

  appendButtonToWidget(table, btnWithout);
  appendButtonToWidget(table, btnWith);
}

// ---------------------------------------------------------------------------
// 6. Student basic info page: slot data JSON export
// ---------------------------------------------------------------------------

/**
 * Reads the current course table on the basic info page into an object
 * keyed by slot letter, e.g.
 *   { slotData: { "A": { courseNo: "CS1100", name: "...", venue: "" } } }
 * `venue` is left empty because the page doesn't show it. Rows without a
 * slot or course number are skipped.
 * @returns {{slotData: Object<string, {courseNo: string, name: string, venue: string}>}}
 */
function extractSlotDataJson() {
  const table = document.getElementById(SHARED_GRID_TABLE_ID);
  if (!table) return { slotData: {} };

  const rows = table.querySelectorAll("tbody > tr");
  const slotData = {};

  rows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    if (cells.length < 3) return;

    // Column layout: 0 course number, 1 name, 2 slot
    const courseNo = cleanCellText(cells[0]).replace(/\s+/g, "").toUpperCase();
    const name = cleanCellText(cells[1]).replace(/\s+/g, " ");
    const slot = cleanCellText(cells[2]).replace(/\s+/g, "").toUpperCase();

    if (!slot || !courseNo) return;

    slotData[slot] = {
      courseNo,
      name,
      venue: ""
    };
  });

  return { slotData };
}

/**
 * Student basic info page only. Adds a "Download Slot Data" button above
 * the course table that downloads the slot data as `slot_data.json`.
 */
function injectStudentBasicInfoButton() {
  if (!isStudentBasicInfoPage()) return;

  const table = document.getElementById(SHARED_GRID_TABLE_ID);
  if (!table) return;

  const btnSlotJson = createHeaderColorButton(
    "iitm-download-slotdata-btn",
    "Download Slot Data",
    () => {
      const data = extractSlotDataJson();
      triggerDownload(data, "slot_data.json");
    }
  );

  appendButtonToWidget(table, btnSlotJson);
}
