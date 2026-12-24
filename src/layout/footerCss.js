/**
 * Page-level CSS added with the footer: room for the footer, the fixed menu,
 * header and top bar on desktop, white menu text, and the .span12 width fix.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Stylesheet text for the footer and the desktop frame (see footer.js). */
const FOOTER_CSS = `
      /* Room at the bottom so the fixed bar never covers the end of the page */
      /* border-box: the theme makes body 100% of the window high, and the
         padding must count inside that or every page gets 40px taller than
         the window and scrolls */
      body { box-sizing: border-box !important; padding-bottom: 40px !important; }
      /* ... and the theme's fixed "height: 100%" must become a minimum: with a
         fixed height, content longer than the window spills out of the body
         and the bottom padding is not part of the page, so the last 40px of
         every long page stayed under the fixed footer */
      html body { height: auto !important; min-height: 100% !important; }

      /* Menu text is white (the theme uses grey). Disabled items stay faded so
         they still look unavailable. */
      #sidebar a,
      #sidebar > ul > li > a,
      #sidebar > ul li ul li a { color: #ffffff !important; }
      #sidebar li.disabled > a { opacity: 0.45; }

      /* Page titles: one look everywhere (the portal mixes a light Tahoma
         h5.pagehead, a large normal-weight h1 and a separate <hr>): bold sans
         with a line underneath. The <hr> that follows a title is hidden since
         the title draws its own line. */
      h5.pagehead, #content-header h1,
      #content .container-fluid > h5:has(+ hr) {
        font-family: ${FONT_STACK} !important;
        font-size: 22px !important;
        font-weight: 700 !important;
        font-style: normal !important;
        line-height: 1.3 !important;
        color: #2e363f;
        text-shadow: none !important;
        margin: 14px 0 16px !important;
        padding: 0 0 8px !important;
        border-bottom: 1px solid #c8cdd2;
      }
      h5.pagehead + hr,
      #content .container-fluid > h5:has(+ hr) + hr { display: none !important; }

      /* Money columns (Payment History): numbers aligned to the right */
      .iitm-amount { text-align: right !important; padding-right: 24px !important; }

      /* Printing: only the page itself, without the menu, bars and buttons */
      @media print {
        #sidebar, #header, #user-nav, #iitm-extension-footer, #iitm-menu-toggle,
        #content .btn, #content input[type="submit"], #content input[type="button"] { display: none !important; }
        body { padding: 0 !important; margin: 0 !important; background: #ffffff !important; }
        #content { margin: 0 !important; min-height: 0 !important; }
      }

      /* The course grid scrolls inside its own box: keep its header row in view */
      #ctl00_MainContent_divGrid thead th { position: sticky; top: 0; z-index: 1; }

      /* The theme gives a plain .span12 a fixed 940px width, wider than the
         content area on windows about 970px to 1200px wide: that made the
         whole page scroll sideways. Let it follow the content area. */
      #content .span12 { width: 100% !important; max-width: 100% !important; box-sizing: border-box; }

      /* The menu list is longer than the page, so the page padding above does
         not reach it: give the list its own space at the end */
      #sidebar > ul { padding-bottom: 48px !important; }

      /* Desktop (971px and wider): the menu is a fixed panel under the logo
         that scrolls on its own, down to the footer, instead of making the
         whole page taller. Its top edge is measured by sidebarScrolls(). */
      @media (min-width: 971px) {
        #sidebar {
          position: fixed !important;
          top: var(--iitm-sidebar-top, 77px) !important;
          bottom: 40px !important;
          left: 0 !important;
          width: 220px !important;
          height: auto !important;
          overflow-x: hidden;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #4a5560 transparent;
        }
        #sidebar > ul { padding-bottom: 0 !important; }

        /* The logo block and the top bar stay in view when the page scrolls.
           The logo block (#header) used to be a full-width band behind the
           page; now it is a 220px block above the menu, and the bar with the
           user name and Sign Out spans the rest of the width. The space the
           band took in the page flow moves into the body's top padding, so
           nothing else shifts (the theme's matching -10px/+10px margins on the
           body and the header are cleared too). */
        body {
          padding-top: var(--iitm-sidebar-top, 77px) !important;
          margin-top: 0 !important; /* the theme pulls the body up 10px ... */
        }
        #header {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          margin: 0 !important; /* ... and pushes the header down by the same */
          width: 220px !important;
          height: var(--iitm-sidebar-top, 77px) !important;
          z-index: 1001 !important;
        }
        /* Logo a little smaller (206px wide by default), centred in the block */
        #header a img {
          width: 170px !important;
          margin-left: 25px;
          top: 18px !important;
        }
        #user-nav {
          position: fixed !important;
          top: 0 !important;
          left: 220px !important;
          right: 0 !important;
          height: 39px !important;
          background: #1f262d !important;
          z-index: 1001 !important;
        }
      }

      /* On tablets the menu is a 52px rail on the left: keep the text clear of it */
      @media (min-width: 768px) and (max-width: 970px) {
        #iitm-extension-footer { padding-left: 62px !important; }
      }
    `;
