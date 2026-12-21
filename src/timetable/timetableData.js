/**
 * Timetable: fixed data. The weekly slot layout, slot colours and period
 * times, ported from the standalone timetable generator's script.js and
 * index.html.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Local storage key of earlier versions, which saved the timetable; cleared on load. */
const TT_OLD_STORAGE_KEY = "iitm-timetable-v1";

/** The days shown, top to bottom. */
const TT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/**
 * How each day's row is built, left to right:
 *   morning   four one-hour slots (8:00 - 11:50)
 *   lunch     the slot that shares the 12:00 / 13:00 columns with lunch (lunch
 *             itself is at 12:00, this slot at 13:00)
 *   long      the 14:00 - 16:45 slot (spans two columns, top row)
 *   below     the two slots under it (14:00 and 15:30 columns)
 *   evening   the 17:00 slot
 *   gn        the 18:30 slot (only shown when something is in it)
 */
const TT_DAY_LAYOUT = {
  Monday:    { morning: ["A", "B", "C", "D"], lunch: "G", long: "P", below: ["H", "M"], evening: "J", gn: "GM" },
  Tuesday:   { morning: ["B", "C", "D", "E"], lunch: "A", long: "Q", below: ["M", "H"], evening: "F", gn: "GT" },
  Wednesday: { morning: ["C", "D", "E", "F"], lunch: "B", long: "R", below: ["J", "K"], evening: "G", gn: "GW" },
  Thursday:  { morning: ["E", "F", "G", "A"], lunch: "D", long: "S", below: ["L", "J"], evening: "H", gn: "GH" },
  Friday:    { morning: ["F", "G", "A", "B"], lunch: "C", long: "T", below: ["K", "L"], evening: "E", gn: "" }
};

/** Slots the timetable has a cell for: course slots found on the page outside this list (e.g. project slots) are skipped. */
const TT_SLOT_OPTIONS = [
  "A", "B", "C", "D", "E", "F", "G", "H", "J", "K", "L", "M",
  "P", "Q", "R", "S", "T", "GM", "GT", "GW", "GH"
];

/** The evening slots; their column is shown only when one of them has a course. */
const TT_GN_SLOTS = ["GM", "GT", "GW", "GH"];

/** Period times, one per column (the last one is the optional 18:30 column). */
const TT_TIMES = [
  "8:00 - 8:50", "9:00 - 9:50", "10:00 - 10:50", "11:00 - 11:50",
  "12:00 - 12:50", "13:00 - 13:50", "14:00 - 15:15", "15:30 - 16:45",
  "17:00 - 17:50", "18:30 - 20:30"
];

/**
 * Background colour per slot ("PG" is the lunch cell). Which slot gets which
 * colour, and the hex values, come from the portal's own timetable page (its
 * classes lite_green, lavender, sky, orange, red, yellow, mossgreen, green,
 * pink, blue, gray, lite_blue, sandal, gray_light and lite_yellow), each
 * lightened by 40% towards white so black text on it is easy to read.
 */
const TT_SLOT_COLORS = {
  A: "#dae6c3", B: "#b3a2c7", C: "#9acddd", D: "#f4bf8f", E: "#d99694",
  F: "#fdf884", G: "#bfb998", H: "#a0d097", J: "#fae5d2", K: "#66799f",
  L: "#a17c7b", M: "#d3ebf1",
  P: "#fefbf1", Q: "#fefbf1", R: "#f8f6f3", S: "#fefbf1", T: "#fefbf1",
  PG: "#f8f6f3",
  GM: "#fefbd9", GT: "#fefbd9", GW: "#fefbd9", GH: "#fefbd9"
};
