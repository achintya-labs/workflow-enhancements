/**
 * Timetable: the data model. The courses found on the page, and the lookup
 * that decides what a timetable cell shows. Nothing is saved between visits:
 * the timetable is built from the page each time.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Courses of this page by slot: { "A": { courseNo, name } } */
const ttState = { slots: {} };

/** @returns {HTMLElement|null} an element of the timetable card by its short id */
function ttEl(id) {
  return document.getElementById("iitm-tt-" + id);
}

/**
 * What a cell shows: the course in that slot, or null for an empty slot.
 * @param {string} slot
 * @returns {{courseNo: string, name: string}|null}
 */
function ttCellData(slot) {
  return ttState.slots[slot] || null;
}
