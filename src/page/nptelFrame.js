/**
 * Transfer Credit page (NPTEL): the list of courses is a page of its own that
 * the portal shows inside a frame. This file runs inside that frame.
 *
 * When there are no courses to choose from, the "Selected Credit" bar (a
 * running total of the courses you pick, see the page's own script) has
 * nothing to total, so it is hidden. It shows again as soon as the course
 * list is filled in.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Path of the frame's page, lowercase. */
const NPTEL_FRAME_PATH = "/student/nptelcoursesdetails.aspx";

/** Adds (once) the rule that hides the credit bar while the course list is empty. */
function applyNptelFrameFix() {
  if (currentPathLower() !== NPTEL_FRAME_PATH) return;
  if (document.getElementById("iitm-nptel-style")) return;
  const style = document.createElement("style");
  style.id = "iitm-nptel-style";
  // With courses the list holds a table; with none the portal replaces it
  // with the words "No data Found"
  style.textContent = `
    #divnpteldetails:not(:has(table)) ~ #divcgpa { display: none !important; }
  `;
  (document.head || document.documentElement).appendChild(style);
}
