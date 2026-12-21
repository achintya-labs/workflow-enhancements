/**
 * Timetable: print / save as PDF. The timetable is drawn as a picture (the
 * same one as "Image") and only that picture is put in the print. A picture
 * always prints in full colour, and sizes to the page, whereas a printed
 * table loses its colours unless the "print backgrounds" setting is on.
 * The print style (see timetableCss.js) hides everything else.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Opens the print dialog for the timetable picture alone (A4 landscape). */
async function ttPrint() {
  ttRender();
  const img = new Image();
  img.src = ttDrawCanvas().toDataURL("image/png");
  try {
    await img.decode(); // the picture must be ready before printing
  } catch (e) {
    return; // could not draw it: nothing to print
  }

  const holder = document.createElement("div");
  holder.id = "iitm-tt-print";
  const title = document.createElement("h2");
  title.textContent = "Timetable";
  // Size set inline with !important: the portal's print styles (Bootstrap)
  // otherwise force images to max-width 100% of a tiny box and shrink this one
  const rules = {
    display: "block", width: "277mm", "max-width": "none", height: "auto",
    "max-height": "172mm", "object-fit": "contain", "object-position": "top center",
  };
  for (const [name, value] of Object.entries(rules)) img.style.setProperty(name, value, "important");
  holder.append(title, img);
  document.body.appendChild(holder);
  document.body.classList.add("iitm-tt-printing");

  const cleanup = () => {
    window.removeEventListener("afterprint", cleanup);
    holder.remove();
    document.body.classList.remove("iitm-tt-printing");
  };
  window.addEventListener("afterprint", cleanup);
  window.print();
}
