/**
 * Pages whose content is an iframe (e.g. NPTEL courses) get a frame of fixed
 * height, which leaves empty space or a second scrollbar. This sizes each
 * frame to what is inside it. Only frames from the same site can be read.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Height of the content of a frame's document: the lowest bottom edge among
 * the page's parts (fixed boxes such as message popups are ignored). The
 * document's own height can't be used, because the theme makes it as tall as
 * the frame, so it could never shrink.
 * @param {Document} doc
 * @returns {number}
 */
function frameContentHeight(doc) {
  const win = doc.defaultView;
  let bottom = 0;
  for (const el of doc.body.children) {
    const style = win.getComputedStyle(el);
    if (style.position === "fixed" || style.display === "none") continue;
    bottom = Math.max(bottom, el.getBoundingClientRect().bottom + win.scrollY);
  }
  return Math.ceil(bottom);
}

/** Sizes every content frame of the page to fit. Safe to call repeatedly. */
function sizeContentFrames() {
  // The grade card page replaces its frame with a PDF viewer (gradeCard.js).
  // Other pages (e.g. NPTEL) use a frame with the same id, so check the page.
  if (isGradeCardPage()) return;
  for (const frame of document.querySelectorAll("#content iframe")) {
    let doc;
    try {
      doc = frame.contentDocument;
    } catch (e) {
      continue; // another site: cannot be read
    }
    if (!doc || !doc.body || doc.readyState !== "complete") continue;
    const height = Math.max(150, frameContentHeight(doc) + 16);
    if (Math.abs(frame.offsetHeight - height) > 4) {
      frame.style.height = height + "px";
      frame.setAttribute("height", String(height));
    }
  }
}

/**
 * Sizes frames when they finish loading, and again shortly after (their
 * content can still be filled in). Registered once, from the top window.
 */
function setupFrameResize() {
  document.addEventListener("load", (e) => {
    if (!e.target || e.target.tagName !== "IFRAME") return;
    sizeContentFrames();
    setTimeout(sizeContentFrames, 500);
    setTimeout(sizeContentFrames, 2000);
  }, true);
}
