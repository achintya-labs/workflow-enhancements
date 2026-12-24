/**
 * Mobile CSS that applies to every small screen: images, tables, grids,
 * widget bodies, the menu toggle button and the page background.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Mobile stylesheet part: common rules. */
const MOBILE_CSS_BASE = `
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
      /* Menu entries in normal weight (the theme makes them bold) */
      #sidebar > ul > li > a > span { font-weight: normal !important; }
      html:not(.iitm-error) { background: #2e363f !important; }
      html:not(.iitm-error) body { background: transparent !important; }
    }
  `;
