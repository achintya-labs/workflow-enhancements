/**
 * Hides the portal's "please use Mozilla Firefox" notice.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Hides the portal's "please use Mozilla Firefox" notice, which it shows on
 * smaller screens. Finds a text node that mentions using Firefox, then hides
 * the largest surrounding element that contains nothing else, so the rest
 * of the page is never hidden by mistake.
 */
function hideBrowserNotice() {
  if (!document.body) return;

  const pattern =
    /(use|using|open|switch\s+to|best\s+viewed\s+(in|with)|recommended)\W+(\w+\W+){0,3}(mozilla|firefox)/i;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!pattern.test(node.nodeValue)) continue;

    let el = node.parentElement;
    if (!el || el.closest("[data-iitm-hidden]")) continue;
    // Climb to the biggest ancestor that holds nothing but the notice text
    const noticeLength = node.nodeValue.trim().length;
    while (
      el.parentElement &&
      el.parentElement !== document.body &&
      el.parentElement.textContent.trim().length <= noticeLength + 5
    ) {
      el = el.parentElement;
    }
    el.setAttribute("data-iitm-hidden", "1");
    el.style.setProperty("display", "none", "important");
  }
}
