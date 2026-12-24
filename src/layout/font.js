/**
 * The portal's font: Inter, bundled with the extension (fonts/), so every
 * device shows the same text and nothing is fetched from another site. The
 * file is the Latin subset of the variable font, which covers every weight in
 * one file. Inter is licensed under the SIL Open Font License (see
 * fonts/Inter-LICENSE.txt).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Font stack: Inter first, then the system's own UI font if it cannot load. */
const FONT_STACK = '"Inter", system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/**
 * Adds the font and the rules that use it (once). Runs as soon as the script
 * loads, in frames too. Icon fonts are left alone: the rules name text
 * elements only, never `i` or `*`.
 */
function applyFont() {
  if (document.getElementById("iitm-font-style")) return;
  const root = document.head || document.documentElement;
  if (!root) return;
  const api = typeof browser !== "undefined" ? browser : chrome;
  const url = api.runtime.getURL("fonts/Inter-latin-variable.woff2");
  const style = document.createElement("style");
  style.id = "iitm-font-style";
  style.textContent = `
    @font-face {
      font-family: "Inter";
      src: url("${url}") format("woff2");
      font-weight: 100 900;
      font-style: normal;
      font-display: block;
    }
    html, body, input, select, textarea, button, table, th, td,
    h1, h2, h3, h4, h5, h6, .btn, .dropdown-menu, .modal, label {
      font-family: ${FONT_STACK} !important;
    }
  `;
  root.appendChild(style);
}
