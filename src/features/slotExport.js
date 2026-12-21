/**
 * JSON export button for the course slot data on the student basic info page.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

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
