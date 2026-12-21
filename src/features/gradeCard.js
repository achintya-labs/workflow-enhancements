/**
 * Grade card page: shows the PDF directly in the page.
 *
 * The portal's grade card page (/student/StudentGradecardDetails.aspx) holds
 * an iframe, which loads a second page, which in turn holds the PDF in an
 * <object> element (as a base64 "data:" address). Letting the iframe load
 * would draw the PDF once inside the iframe and then again when it is moved,
 * so the iframe is removed as soon as it appears: the extension fetches the
 * inner page itself, takes the PDF out and puts it in the page, drawn once.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 9. Grade card: PDF without the iframe
// ---------------------------------------------------------------------------

/** True once the iframe has been taken out and the PDF is being fetched. */
let gradeCardStarted = false;

/**
 * Adds (once) the grade card page's styles:
 *  - the iframe is hidden straight away, in case it is on screen before it
 *    can be removed,
 *  - the page's side padding and the panel's bottom padding are removed, so
 *    the PDF fills the whole content area with no white margin around it.
 */
function applyGradeCardLayout() {
  if (document.getElementById("iitm-gradecard-style")) return;
  const style = document.createElement("style");
  style.id = "iitm-gradecard-style";
  style.textContent = `
    #${GRADE_CARD_FRAME_ID} { display: none !important; }
    #content { padding-bottom: 0 !important; }
    #content > .container-fluid { padding-left: 0 !important; padding-right: 0 !important; }
    #iitm-gradecard-loading {
      padding: 14px 20px;
      font-size: 14px;
      color: #333333;
    }
  `;
  // <head> may not exist yet this early in the page load
  (document.head || document.documentElement).appendChild(style);
}

/**
 * Replaces the grade card iframe with the PDF it would show.
 *  1. Takes the iframe out of the page right away (so it never loads) and
 *     shows "Loading grade card…" in its place.
 *  2. Fetches the page the iframe pointed at (same site, same login) and
 *     finds the PDF <object> in it.
 *  3. Puts a new <object> with that PDF where the iframe was.
 * If anything goes wrong the iframe is put back, so the page still works.
 * Safe to call repeatedly: it only acts once.
 */
function renderGradeCardPdf() {
  if (!isGradeCardPage()) return;
  applyGradeCardLayout();

  const frame = document.getElementById(GRADE_CARD_FRAME_ID);
  if (!frame || gradeCardStarted) return;
  gradeCardStarted = true;

  const url = frame.src; // resolved to a full address by the browser
  const parent = frame.parentNode;

  // Placeholder while the report is fetched
  const loading = document.createElement("div");
  loading.id = "iitm-gradecard-loading";
  loading.textContent = "Loading grade card…";
  parent.insertBefore(loading, frame);
  frame.remove();

  /** Puts the portal's own iframe back (used if the fetch fails). */
  const restoreFrame = () => {
    parent.insertBefore(frame, loading);
    loading.remove();
    frame.style.display = "";
    // The page style above hides the iframe; let it show again
    const style = document.getElementById("iitm-gradecard-style");
    if (style) style.remove();
  };

  fetch(url, { credentials: "same-origin", cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("status " + response.status);
      return response.text();
    })
    .then((html) => {
      // Parsing does not run the page's scripts
      const doc = new DOMParser().parseFromString(html, "text/html");
      const source = doc.querySelector("object[type='application/pdf'][data]");
      if (!source) throw new Error("no PDF in the report page");

      const pdf = document.createElement("object");
      pdf.id = GRADE_CARD_PDF_ID;
      pdf.type = "application/pdf";
      pdf.data = source.getAttribute("data");
      pdf.style.cssText = "display: block; width: 100%; border: 0;";
      // The portal's own "can't show the file" message, if the browser can't
      pdf.textContent = (source.textContent || "").trim();
      loading.replaceWith(pdf);
      sizeGradeCardPdf();
    })
    .catch(() => {
      restoreFrame();
    });
}

/**
 * Makes the PDF as tall as the space between its top edge and the footer bar
 * (the 40px reserved at the bottom of every page), so it fills the content
 * area and the page doesn't need to scroll (the PDF viewer scrolls itself).
 * Never shorter than 480px. Called after the PDF is added and when the window
 * is resized.
 */
function sizeGradeCardPdf() {
  const pdf = document.getElementById(GRADE_CARD_PDF_ID);
  if (!pdf) return;
  const top = pdf.getBoundingClientRect().top;
  const height = Math.max(480, Math.round(window.innerHeight - top - 40));
  const value = height + "px";
  if (pdf.style.height !== value) pdf.style.height = value;
}
