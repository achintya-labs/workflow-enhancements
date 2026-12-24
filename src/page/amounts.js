/**
 * Money columns: amounts written with Indian digit grouping (1,11,350.00)
 * and aligned to the right, on the Payment History page. Columns are found
 * by their header text ("... Fee", "... Amount"); other numbers are left alone.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Payment History page path (the portal spells it "Histroy"). */
const PAYMENT_HISTORY_PATH = "/student/paymenthistroy.aspx";

/**
 * Formats a plain number with Indian grouping and two decimals.
 * @param {string} digits Text such as "111350" or "111350.5".
 * @returns {string} e.g. "1,11,350.00"
 */
function formatIndianAmount(digits) {
  const [whole, fraction = ""] = digits.split(".");
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3 : last3;
  return grouped + "." + (fraction + "00").slice(0, 2);
}

/** Formats and right-aligns the fee and amount columns. Safe to repeat. */
function formatAmounts() {
  if (currentPathLower() !== PAYMENT_HISTORY_PATH) return;
  for (const table of document.querySelectorAll("#content table")) {
    const headRow = Array.from(table.rows).find((r) => r.querySelector("th"));
    if (!headRow) continue;
    const columns = [];
    Array.from(headRow.cells).forEach((cell, i) => {
      const text = (cell.textContent || "").replace(/\s+/g, " ").trim();
      if (/\b(fee|amount)\b/i.test(text) && !/\b(on|date)\b/i.test(text)) columns.push(i);
    });
    if (!columns.length) continue;

    for (const i of columns) {
      const head = headRow.cells[i];
      if (head) head.classList.add("iitm-amount");
    }
    for (const row of table.rows) {
      if (row === headRow) continue;
      for (const i of columns) {
        const cell = row.cells[i];
        if (!cell) continue;
        cell.classList.add("iitm-amount");
        for (const node of [cell, ...cell.querySelectorAll("span")]) {
          const text = (node.textContent || "").trim();
          if (node.children.length === 0 && /^\d+(\.\d+)?$/.test(text)) {
            const formatted = formatIndianAmount(text);
            if (node.textContent !== formatted) node.textContent = formatted;
          }
        }
      }
    }
  }
}
