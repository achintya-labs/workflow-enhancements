/**
 * Mobile CSS for tablets (768px to 970px): the menu is an icon rail on the left
 * that expands.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Mobile stylesheet part: tablets. */
const MOBILE_CSS_TABLET = `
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
      #sidebar.iitm-menu-open { width: 250px !important; min-width: 250px !important; max-width: none !important; }
      #sidebar, #sidebar > ul, #sidebar > ul > li { box-sizing: border-box; }
      #sidebar > ul > li { width: 100% !important; overflow: hidden; }

      /* Toggle button: just the ☰ icon when collapsed, "☰ Menu" when open */
      #iitm-menu-toggle {
        display: block;
        width: 100%;
        padding: 14px 0;
        text-align: center;
        font-size: 20px;
        color: #ffffff;
        background: #2b333b;   /* same as the rail, expanded or not */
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
      /* Labels are all spans (bare text is wrapped by wrapBareMenuLabels) */
      #sidebar > ul > li > a { overflow: hidden; text-overflow: clip; }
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
      #sidebar.iitm-menu-open > ul > li > a { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    }
`;
