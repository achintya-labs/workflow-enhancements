/**
 * Mobile and tablet fixes: makes the desktop-only portal usable on small
 * screens.
 *
 * What it changes, by screen width:
 *   up to 480px   the theme's own phone layout, plus fixes (below)
 *   up to 767px   phones: the menu is a collapsible full-width list
 *   768px - 970px tablets: the menu is an icon rail on the left that expands
 *   up to 970px   header and user bar are stacked so they don't overlap
 *
 * Everything is done with CSS and a few small DOM additions. The portal's own
 * elements are never moved or rewritten (except hiding the Firefox notice).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// 7. Mobile layout fixes
// ---------------------------------------------------------------------------

/**
 * True on phones and small touch devices. Uses the physical screen width
 * because on a phone the page's layout width is usually forced to ~980px.
 * @returns {boolean}
 */
function isMobileDevice() {
  return (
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

/**
 * Adds the mobile stylesheet (once). It:
 *  - lets wide tables and grids scroll sideways inside their own box instead
 *    of stretching the whole page,
 *  - lets the JSON export buttons sit under the widget title instead of
 *    floating over it,
 *  - turns the sidebar into a collapsible menu: a full-width list on phones
 *    and an icon rail on tablets (see applyMenuToggle for the button),
 *  - stacks the logo and user bar so they don't overlap,
 *  - keeps the page from scrolling sideways,
 *  - stops inputs from zooming the page when focused (needs 16px text).
 * CSS only, so the portal's own elements are not moved or changed.
 */
function applyMobileStyles() {
  if (document.getElementById("mobile-fixes-style") || !document.head) return;

  const style = document.createElement("style");
  style.id = "mobile-fixes-style";
  style.textContent = `
    /* Images never wider than the screen */
    img { max-width: 100%; height: auto; }

    /* Less side padding so content gets more of the narrow screen */
    .container-fluid {
      padding-left: 8px !important;
      padding-right: 8px !important;
    }

    /* Other tables of this style: scroll sideways (the basic details table is
       laid out as two columns instead, see appearance.js) */
    table.one:not(#ctl00_MainContent_tblBasicDetails) {
      display: block;
      overflow-x: auto;
      white-space: nowrap;
      max-width: 100%;
    }

    /* Course grid: keep columns readable and scroll instead of squeezing */
    #ctl00xMainContentxuwgCourseDetails_main {
      min-width: 560px !important;
    }

    /* Academic calendar: same idea */
    .calstyle {
      min-width: 420px;
    }

    /* Let the grid container and widget bodies scroll sideways with touch */
    #ctl00_MainContent_divGrid,
    .widget-content {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      max-width: 100%;
    }

    /* Widget title bar grows to fit, and our export buttons (ids starting
       with iitm-download-) sit inline under the title instead of floating
       right over it */
    .widget-title {
      height: auto !important;
      overflow: hidden;
    }
    [id^='iitm-download-'] {
      float: none !important;
      display: inline-block;
      margin: 4px !important;
    }

    /* Menu toggle button (added by applyMenuToggle) */
    #iitm-menu-toggle { display: none; }
    #iitm-menu-toggle .iitm-menu-label { margin-left: 6px; }

    /* Dark page background (the theme paints it cyan between 481px and 970px).
       Set on the root element only: a body background would cover the header,
       which sits behind the body. */
    @media (max-width: 970px) {
      html { background: #2e363f !important; }
      body { background: transparent !important; }
    }

    /* PHONES (up to 767px): the menu is a full-width list under the header,
       hidden until the toggle button is tapped */
    @media (max-width: 767px) {
      #iitm-menu-toggle {
        display: block;
        width: 100%;
        padding: 10px 14px;
        text-align: left;
        font-size: 15px;
        font-weight: 600;
        color: #ffffff;
        background: #27a9e3;
        border: 0;
        border-radius: 0;
        cursor: pointer;
      }
      #sidebar > ul { display: none !important; }
      #sidebar.iitm-menu-open > ul { display: block !important; }

      /* The theme only stacks the sidebar under 480px, so do it here too */
      #sidebar {
        position: relative !important;
        float: none !important;
        width: 100% !important;
        height: auto !important;
      }
      #sidebar > ul {
        position: static !important;
        width: 100% !important;
        height: auto !important;
        margin: 0 !important;
      }
      /* Show every label (the theme hides them in its icon strip), and keep
         submenus in the normal flow */
      #sidebar > ul > li > a > span { display: inline !important; }
      #sidebar > ul ul { position: static !important; }
      /* No left margin now that the sidebar is not beside the content */
      #content { margin-left: 0 !important; }
    }

    /* TABLETS (768px to 970px): an icon rail fixed to the left edge. The
       toggle button expands it to show the labels. */
    @media (min-width: 768px) and (max-width: 970px) {
      /* Leave room for the 52px rail so it never covers the page */
      body { padding-left: 52px !important; }
      #content { margin-left: 0 !important; }

      /* The rail: fixed to the left edge, full height, scrolls on its own if
         the list is longer than the screen. Expanded, it slides over the page. */
      #sidebar {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: auto !important;
        bottom: 0 !important;
        float: none !important;
        width: 52px !important;
        height: auto !important;
        overflow-x: hidden;
        overflow-y: auto;
        z-index: 1000 !important;
        background: #2b333b;
        box-shadow: 2px 0 6px rgba(0, 0, 0, 0.35);
      }
      #sidebar.iitm-menu-open { width: 250px !important; }

      /* Toggle button: just the ☰ icon when collapsed, "☰ Menu" when open */
      #iitm-menu-toggle {
        display: block;
        width: 100%;
        padding: 14px 0;
        text-align: center;
        font-size: 20px;
        color: #ffffff;
        background: #27a9e3;
        border: 0;
        border-radius: 0;
        cursor: pointer;
      }
      #iitm-menu-toggle .iitm-menu-label { display: none; }
      #sidebar.iitm-menu-open #iitm-menu-toggle {
        text-align: left;
        padding-left: 16px;
        font-size: 16px;
        font-weight: 600;
      }
      #sidebar.iitm-menu-open #iitm-menu-toggle .iitm-menu-label { display: inline; }

      /* Always show the list; collapsed it is icons only */
      #sidebar > ul {
        display: block !important;
        position: static !important;
        width: 100% !important;
        height: auto !important;
        margin: 0 !important;
        background: transparent !important;
      }
      #sidebar > ul > li > a {
        display: block;
        padding: 12px 0 !important;
        text-align: center;
        font-size: 0;           /* hides label text that is not in a <span> */
        white-space: nowrap;
      }
      #sidebar > ul > li > a > i {
        font-size: 18px;
        margin: 0;
      }
      /* Collapsed: hide the labels and any submenus */
      #sidebar > ul > li > a > span { display: none !important; }
      #sidebar > ul ul { display: none !important; }

      /* Expanded: icons with labels beside them, left-aligned */
      #sidebar.iitm-menu-open > ul > li > a {
        text-align: left;
        padding: 12px 16px !important;
        font-size: 14px;
      }
      #sidebar.iitm-menu-open > ul > li > a > i { margin-right: 12px; }
      #sidebar.iitm-menu-open > ul > li > a > span { display: inline !important; }
    }

    /* Top bar: the theme pulls the user bar up over the logo on phones, so
       put the logo and the user bar back into normal flow, one under the other */
    @media (max-width: 970px) {
      #header {
        height: auto !important;
        padding: 16px 0 !important;
        margin-top: 0 !important;
        text-align: center;
      }
      /* Smaller logo in the centre, with extra space above and below */
      #header a img {
        top: 0 !important;
        width: 38% !important;
        max-width: 150px;
      }
      /* User bar: a full-width strip under the logo, with no offset */
      html body #user-nav {
        float: none !important;
        position: relative !important;
        left: 0 !important;
        right: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box;
        margin: 0 !important;
        border-top: 0 !important;
      }
      html body #user-nav > ul {
        display: flex;
        justify-content: flex-end;
        position: static !important;
        box-sizing: border-box;
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        border-radius: 0 !important;
        background: #2e363f !important;
      }
      /* Square corners so the strip is flush with the screen edges */
      html body #user-nav > ul > li {
        border-radius: 0 !important;
      }
      /* Never let the page scroll sideways. border-box keeps the padding
         added above from making the body wider than the screen. */
      html { overflow-x: hidden; }
      body {
        box-sizing: border-box;
        max-width: 100vw;
      }
    }

    /* 16px text stops mobile browsers from zooming in when a field is focused */
    input[type='text'], input[type='password'], select, textarea {
      font-size: 16px !important;
    }
  `;
  document.head.appendChild(style);
}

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

/**
 * Adds a second stylesheet (once) with fixes that depend only on the window
 * width, so it runs on every device, not just detected phones and tablets:
 *  - replaces the theme's cyan page background (used between 481px and 970px
 *    wide, including on the login page) with the normal dark one,
 *  - keeps the login icons on the same row as their inputs, with
 *    touch-sized inputs and Login button,
 *  - widens the login box on tablets.
 * The background is set on the root element only: a body background would
 * cover the header, which sits behind the body.
 */
function applyWidthBasedFixes() {
  if (document.getElementById("width-fixes-style") || !document.head) return;

  const style = document.createElement("style");
  style.id = "width-fixes-style";
  style.textContent = `
    /* Dark background instead of the theme's cyan */
    @media (min-width: 481px) and (max-width: 970px) {
      html { background: #2e363f !important; }
      body { background: transparent !important; }
    }

    /* Login box: keep each icon on the same row as its input. The theme's
       fixed 75% input width pushes the input onto a second line on some
       widths, so lay each row out as icon + input side by side. */
    @media (max-width: 970px) {
      #loginbox .main_input_box {
        display: flex;
        align-items: stretch;
        justify-content: center;
      }
      #loginbox .main_input_box .add-on {
        flex: 0 0 auto;
        box-sizing: border-box;
        width: 40px;
        height: 38px;
        padding: 0;
        line-height: 38px;
        text-align: center;
      }
      #loginbox .main_input_box input.login_textbox {
        flex: 1 1 auto;
        box-sizing: border-box;
        width: auto !important;
        height: 38px;
        padding: 0 10px;
        font-size: 15px !important;
        min-width: 0;
        margin-bottom: 0;
      }
      /* Bigger Login and Cancel buttons, easier to tap */
      #loginbox #Login,
      #loginbox button.btn {
        height: 38px;
        padding: 0 22px;
        font-size: 15px;
      }
    }

    /* Login box width on tablets only: below 481px the theme's own phone
       width (90%) is used unchanged */
    @media (min-width: 481px) and (max-width: 970px) {
      #loginbox {
        width: 60% !important;
        min-width: 300px;
        max-width: 460px;
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Applies all the mobile fixes. The width-based fixes always run. The rest
 * runs only on phones and small touch screens so the desktop layout is left
 * untouched. Safe to call repeatedly: every step checks whether it has
 * already been done.
 */
function applyMobileFixes() {
  // Width-based fixes: apply on any device
  applyWidthBasedFixes();
  if (!isMobileDevice()) {
    keepStylesLast();
    return;
  }
  // Phones and tablets only
  applyMobileViewport();
  applyMobileStyles();
  applyMenuToggle();
  hideBrowserNotice();
  // Last, so our stylesheets end up after the portal's (see keepStylesLast)
  keepStylesLast();
}
