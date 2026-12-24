/**
 * Mobile CSS for phones (up to 767px): the menu is a collapsible full-width list.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Mobile stylesheet part: phones. */
const MOBILE_CSS_PHONE = `
    /* PHONES (up to 767px): the menu is a full-width list under the header,
       hidden until the toggle button is tapped */
    @media (max-width: 767px) {
      #iitm-menu-toggle {
        display: block;
        width: 100%;
        padding: 7px 12px;
        text-align: left;
        font-size: 13px;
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
      /* Smaller, tighter entries (the theme's are 12px bold with 7px of
         padding above and below) */
      #sidebar > ul > li { padding: 0 10px !important; }
      #sidebar > ul > li > a { padding: 6px 4px !important; }
      #sidebar > ul > li > a > span { font-size: 12px !important; }
      #sidebar > ul > li > a > i { font-size: 13px; }
      #iitm-menu-filter-box { padding: 6px 10px; }
      #iitm-menu-filter-box input { padding: 4px 8px; font-size: 12px; }
      #sidebar > ul ul { position: static !important; }
      /* No left margin now that the sidebar is not beside the content */
      #content { margin-left: 0 !important; }
    }
`;
