/**
 * Re-enables right-click, text selection, copy and paste.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 1. Re-enable right-click, text selection, copy and paste
// ---------------------------------------------------------------------------

// Events the site blocks. Stopping propagation in the capture phase keeps
// the site's own handlers from running (and calling preventDefault), so the
// browser's default behaviour still happens.
const blockedEvents = [
  "contextmenu",
  "selectstart",
  "copy",
  "cut",
  "paste",
  "dragstart"
];

blockedEvents.forEach((eventName) => {
  window.addEventListener(
    eventName,
    (e) => {
      e.stopPropagation();
    },
    true
  );
});

// The Infragistics course grid has its own mouse handlers that stop
// selection, so mousedown is also stopped when it starts inside the grid.
window.addEventListener(
  "mousedown",
  (e) => {
    if (
      e.target &&
      e.target.closest &&
      e.target.closest("#ctl00_MainContent_divGrid, [id*='uwgCourseDetails']")
    ) {
      e.stopPropagation();
    }
  },
  true
);

/**
 * Removes the site's restrictions on selecting and copying text:
 *  - injects CSS that forces `user-select: text` everywhere,
 *  - strips inline blocking attributes/handlers (oncopy, onselectstart, ...),
 *  - clears the extra mouse handlers on the course grid,
 *  - clears handlers set on `document` and `document.body`.
 * Safe to call repeatedly.
 * @param {ParentNode} [root=document] Subtree to clean.
 */
function enableSelectionAndClipboard(root = document) {
  // Add the override stylesheet once
  if (!document.getElementById("enable-selection-style") && document.head) {
    const style = document.createElement("style");
    style.id = "enable-selection-style";
    style.textContent = `
      *, *::before, *::after {
        -webkit-user-select: text !important;
        -moz-user-select: text !important;
        -ms-user-select: text !important;
        user-select: text !important;
      }
      [unselectable] {
        -moz-user-select: text !important;
        user-select: text !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Attributes and handler properties that block selection or clipboard use
  const attrs = [
    "oncontextmenu",
    "onselectstart",
    "oncopy",
    "oncut",
    "onpaste",
    "ondragstart",
    "unselectable",
    "hidefocus"
  ];

  const elements = root.querySelectorAll ? root.querySelectorAll("*") : [];
  elements.forEach((el) => {
    attrs.forEach((attr) => {
      if (el.hasAttribute(attr)) {
        el.removeAttribute(attr);
      }
      // Handlers assigned from script live on the element property
      if (attr.startsWith("on") && typeof el[attr] === "function") {
        el[attr] = null;
      }
    });
  });

  // The course grid also uses mouse handlers to block selection
  const gridEls = root.querySelectorAll
    ? root.querySelectorAll("[id*='uwgCourseDetails'], #ctl00_MainContent_divGrid")
    : [];
  const gridMouseAttrs = ["onmousedown", "onmousemove", "onmouseup", "onselectstart"];
  gridEls.forEach((el) => {
    gridMouseAttrs.forEach((attr) => {
      if (el.hasAttribute(attr)) el.removeAttribute(attr);
      if (typeof el[attr] === "function") el[attr] = null;
    });
  });

  // Page-level handlers (`document.body` and `document`)
  if (document.body) {
    attrs.forEach((attr) => {
      if (attr.startsWith("on")) document.body[attr] = null;
    });
  }
  document.oncontextmenu = null;
  document.onselectstart = null;
  document.oncopy = null;
  document.oncut = null;
  document.onpaste = null;
}
