/**
 * Mobile detection and style housekeeping: is this a phone or tablet, the
 * viewport tag, and keeping our stylesheets after the portal's own.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * True on phones, small touch devices and narrow windows (970px or less). Uses the physical screen width
 * because on a phone the page's layout width is usually forced to ~980px.
 * @returns {boolean}
 */
function isMobileDevice() {
  return (
    // A narrow window (split screen, resized desktop browser) counts too
    window.innerWidth <= 970 ||
    window.screen.width <= 900 ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
  );
}

/**
 * Our two stylesheets, in the order they should end up at the end of <head>.
 */
const OUR_STYLE_IDS = ["width-fixes-style", "mobile-fixes-style"];

/**
 * Moves our <style> elements to the very end of <head> once the page has
 * finished loading. Our script runs while the page is still loading, so our
 * CSS can be inserted before the portal's own stylesheets. Both use
 * `!important`, and when two rules are equally specific the later one wins,
 * so the portal's CSS would then beat ours (this is what pushed the user bar
 * off to the right). Moving ours last makes ours win.
 *
 * They are moved together, in a fixed order, and only when they are not
 * already the last elements. Moving them one at a time would make each one
 * push the other out of last place and loop forever through the page observer.
 */
function keepStylesLast() {
  if (!document.head || document.readyState === "loading") return;

  const styles = OUR_STYLE_IDS.map((id) => document.getElementById(id)).filter(Boolean);
  if (styles.length === 0) return;

  // Already the last elements, in order? Then there is nothing to do.
  const children = Array.from(document.head.children);
  const tail = children.slice(children.length - styles.length);
  if (tail.every((el, i) => el === styles[i])) return;

  styles.forEach((style) => document.head.appendChild(style));
}

/**
 * Makes sure the page has a mobile viewport tag. Without it, phones render
 * the page at desktop width and shrink it to fit. Replaces any existing
 * viewport tag that doesn't use the device width.
 */
function applyMobileViewport() {
  if (!document.head) return;

  const wanted = "width=device-width, initial-scale=1";
  let meta = document.head.querySelector("meta[name='viewport']");
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }
  if (meta.content !== wanted) {
    meta.content = wanted;
  }
}
