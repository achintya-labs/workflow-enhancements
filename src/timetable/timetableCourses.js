/**
 * Timetable: courses from the page. Reads the Course Details table (the same
 * data as "Download Slot Data") and fills the timetable from it.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Puts the courses of the Course Details table into the timetable state.
 * @returns {number} how many courses the page has (0 if the table is not there yet)
 */
function ttAddCoursesFromPage() {
  const found = extractSlotDataJson().slotData;
  // Slots the timetable has no place for (e.g. project slots) are skipped
  const slots = Object.keys(found).filter((slot) => TT_SLOT_OPTIONS.includes(slot));
  ttState.slots = {};
  for (const slot of slots) {
    ttState.slots[slot] = { courseNo: found[slot].courseNo, name: found[slot].name };
  }
  return slots.length;
}
