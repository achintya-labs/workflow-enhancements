/**
 * Timetable: download as a PNG picture. The picture is drawn straight onto a
 * canvas from the table's cells, so no library is needed.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Picture pixels per screen pixel (3 keeps text sharp when zoomed or printed). */
const TT_IMAGE_SCALE = 3;

/** Splits text into lines no wider than `width`, breaking at spaces. */
function ttWrapText(ctx, text, width) {
  const lines = [];
  let line = "";
  for (let word of text.split(/\s+/).filter(Boolean)) {
    // A single word wider than the cell is cut into pieces that fit
    while (ctx.measureText(word).width > width && word.length > 1) {
      let n = word.length - 1;
      while (n > 1 && ctx.measureText(word.slice(0, n)).width > width) n--;
      if (line) lines.push(line);
      lines.push(word.slice(0, n));
      line = "";
      word = word.slice(n);
    }
    const test = line ? line + " " + word : word;
    if (line && ctx.measureText(test).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the text of one cell, centred, and returns nothing. */
function ttDrawCellText(ctx, td, x, y, w, h) {
  const style = getComputedStyle(td);
  const fonts = { "tt-l-code": "bold 11px", "tt-l-name": "10px" };
  // Header and day cells hold plain text; filled cells hold one div per line
  const parts = td.children.length
    ? Array.from(td.children).map((c) => ({ text: c.textContent, font: fonts[c.className] || "11px" }))
    : [{ text: td.textContent, font: (style.fontWeight >= 600 ? "bold " : "") + "11px" }];
  // Lay the text out at full size; if it is taller than the cell, shrink it
  // a step at a time (down to 60%) until it fits
  let lines = [];
  let lineHeight = 13;
  for (let scale = 1; scale >= 0.6; scale -= 0.1) {
    lines = [];
    for (const part of parts) {
      const base = parseFloat(part.font.match(/[\d.]+(?=px)/)[0]); // e.g. "bold 11px" -> 11
      const size = Math.max(6, Math.round(base * scale * 10) / 10);
      const font = part.font.replace(/[\d.]+px/, size + "px") + " sans-serif";
      ctx.font = font;
      for (const text of ttWrapText(ctx, part.text, w - 8)) lines.push({ text, font });
    }
    lineHeight = 13 * scale;
    if (lines.length * lineHeight <= h - 4) break;
  }
  let ty = y + h / 2 - ((lines.length - 1) * lineHeight) / 2;
  ctx.fillStyle = style.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const { text, font } of lines) {
    ctx.font = font;
    ctx.fillText(text, x + w / 2, ty);
    ty += lineHeight;
  }
}

/**
 * Draws the visible timetable onto a new canvas, cell by cell, using each
 * cell's position, background, text colour and fading.
 * @returns {HTMLCanvasElement}
 */
function ttDrawCanvas() {
  // The picture is always light: switch dark mode off while the cells are read
  const root = document.documentElement;
  const wasDark = root.classList.contains(THEME_CLASS);
  root.classList.remove(THEME_CLASS);
  try {
    return ttDrawCanvasNow();
  } finally {
    if (wasDark) root.classList.add(THEME_CLASS);
  }
}

/** The drawing itself; see ttDrawCanvas. */
function ttDrawCanvasNow() {
  const table = ttEl("table");
  const origin = table.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(origin.width * TT_IMAGE_SCALE);
  canvas.height = Math.ceil(origin.height * TT_IMAGE_SCALE);
  const ctx = canvas.getContext("2d");
  ctx.scale(TT_IMAGE_SCALE, TT_IMAGE_SCALE);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, origin.width, origin.height);

  for (const td of table.querySelectorAll("td, th")) {
    const r = td.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue; // hidden column
    const style = getComputedStyle(td);
    const x = r.left - origin.left;
    const y = r.top - origin.top;
    ctx.globalAlpha = parseFloat(style.opacity) || 1;
    ctx.fillStyle = style.backgroundColor;
    ctx.fillRect(x + 1, y + 1, r.width - 2, r.height - 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 1, y + 1, r.width - 2, r.height - 2);
    ctx.clip(); // text never spills into the next cell
    ttDrawCellText(ctx, td, x, y, r.width, r.height);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  return canvas;
}

/** Downloads the timetable as timetable.png. */
function ttDownloadImage() {
  ttRender();
  ttDrawCanvas().toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "timetable.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, "image/png");
}
