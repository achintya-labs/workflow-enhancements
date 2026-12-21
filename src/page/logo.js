/**
 * The header logo: every link in the header goes to the home page, and a
 * click on the logo image itself also does.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Makes the logo in the page header link to the student home page. The
 * portal's own link is broken (it contains a stray "~" in the path).
 * Safe to call repeatedly.
 */
function applyLogoLink() {
  document.querySelectorAll("#header a").forEach((a) => {
    if (a.getAttribute("href") !== BASIC_INFO_URL) {
      a.setAttribute("href", BASIC_INFO_URL);
    }
  });
}

/**
 * Makes the header logo clickable. The portal's header sits behind the page
 * (negative z-index), so the page covers the logo's link and a normal click
 * never reaches it. This listens for clicks on the whole page and checks
 * whether the click landed where the logo is drawn; if so, it opens the home
 * page. The pointer cursor is shown over the logo too. Register once at
 * startup (not from runAll) so listeners don't pile up.
 */
function setupLogoClick() {
  /** True if the point (x, y) is over the header logo. */
  const overLogo = (x, y) => {
    const img = document.querySelector("#header img");
    if (!img) return false;
    const r = img.getBoundingClientRect();
    return r.width > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  window.addEventListener(
    "click",
    (e) => {
      // Plain left click only, so Ctrl/Shift-click and menus behave normally
      if (e.button !== 0 || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      // Anything the user really clicked (links, buttons, fields) keeps working
      if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea, label")) return;
      if (!overLogo(e.clientX, e.clientY)) return;
      e.preventDefault();
      window.location.assign(BASIC_INFO_URL);
    },
    true
  );

  window.addEventListener(
    "mousemove",
    (e) => {
      const want = overLogo(e.clientX, e.clientY) ? "pointer" : "";
      if (document.documentElement.style.cursor !== want) {
        document.documentElement.style.cursor = want;
      }
    },
    { passive: true }
  );
}
