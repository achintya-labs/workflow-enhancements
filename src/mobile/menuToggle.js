/**
 * The "Menu" toggle button that collapses the side menu on phones and tablets.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Adds a "Menu" toggle button at the top of the sidebar so the menu can be
 * collapsed on phones (the portal's own toggle is missing). The button is
 * only visible on narrow screens, see applyMobileStyles. The sidebar is
 * re-rendered by the page, so this adds the button again when it is gone.
 */
function applyMenuToggle() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar || document.getElementById("iitm-menu-toggle")) return;

  const btn = document.createElement("button");
  btn.id = "iitm-menu-toggle";
  btn.type = "button";
  const icon = document.createElement("span");
  icon.textContent = "\u2630";
  const label = document.createElement("span");
  label.className = "iitm-menu-label";
  label.textContent = "Menu";
  btn.append(icon, label);
  btn.setAttribute("aria-label", "Menu");
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    sidebar.classList.toggle("iitm-menu-open");
  });
  sidebar.insertBefore(btn, sidebar.firstChild);
}
