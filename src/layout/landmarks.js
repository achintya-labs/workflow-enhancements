/**
 * Accessibility: page landmarks and alt text, so screen readers can jump to
 * the menu and the content. Nothing changes visually.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Adds roles, labels and alt text where the portal has none. Safe to repeat. */
function addLandmarks() {
  const root = document.documentElement;
  if (root && !root.getAttribute("lang")) root.setAttribute("lang", "en");

  const sidebar = document.getElementById("sidebar");
  if (sidebar && sidebar.getAttribute("role") !== "navigation") {
    sidebar.setAttribute("role", "navigation");
    sidebar.setAttribute("aria-label", "Main menu");
  }
  const content = document.getElementById("content");
  if (content && content.getAttribute("role") !== "main") content.setAttribute("role", "main");
  const userNav = document.getElementById("user-nav");
  if (userNav && userNav.getAttribute("role") !== "navigation") {
    userNav.setAttribute("role", "navigation");
    userNav.setAttribute("aria-label", "User menu");
  }

  // The logo (a link to the home page) has no alt text
  for (const img of document.querySelectorAll("#header img")) {
    if (!img.hasAttribute("alt")) img.setAttribute("alt", "IIT Madras Workflow portal, home");
  }
}
