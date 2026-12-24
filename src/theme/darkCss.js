/**
 * Dark mode: the stylesheet. Every rule starts with `html.iitm-dark`, so
 * nothing changes unless that class is on the page (see theme.js). The
 * portal's header, menu and footer are already dark, so this only turns the
 * light content area dark, plus the form controls, tables and popups in it.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * One rule per timetable slot: the slot's light colour darkened to about 45%
 * (so light text reads well on it). Colours that are nearly white (the
 * unused-looking slots such as P, Q, R and lunch) become a plain dark grey.
 * @returns {string} CSS text
 */
function ttDarkSlotRules() {
  return Object.entries(TT_SLOT_COLORS).map(([slot, hex]) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const nearWhite = (r + g + b) / 3 > 235;
    const dark = nearWhite ? "#262628" : "rgb(" + [r, g, b].map((c) => Math.round(c * 0.45)).join(",") + ")";
    return `html.iitm-dark .tt-table td[data-slot="${slot}"] { background-color: ${dark} !important; }`;
  }).join("\n  ");
}

/** Stylesheet text for dark mode. */
const DARK_CSS = `
  /* The extension's own buttons (Image, Print, Download ...): much darker */
  /* Built-in controls (file pickers, scrollbars, select lists) draw themselves dark */
  html.iitm-dark { color-scheme: dark; }
  html.iitm-dark { --iitm-btn: #000000; --iitm-btn-hover: #1c1c1f; --iitm-btn-border: #000000; }

  /* Only the content area changes: it is made darker than the menu bar and
     top bar (#1f262d to #2e363f), which look the same in both themes */
  /* (the page's own background shows behind the menu and top bar, so it is left alone) */
  html.iitm-dark body { color: #d6dbe0 !important; }
  html.iitm-dark #content { background: #0d0d0e !important; }
  html.iitm-dark #content-header h1,
  html.iitm-dark h1, html.iitm-dark h2, html.iitm-dark h3,
  html.iitm-dark h4, html.iitm-dark h5.pagehead { color: #e6e9ec !important; text-shadow: none !important; }
  html.iitm-dark #content a { color: #7cc4ea; }
  html.iitm-dark #content a:hover { color: #9bd8f5; }
  html.iitm-dark h5.pagehead, html.iitm-dark #content-header h1,
  html.iitm-dark #content .container-fluid > h5:has(+ hr) { border-bottom-color: #333336 !important; color: #e6e9ec !important; }
  html.iitm-dark hr { border-color: #333336 !important; }
  /* "Loading grade card…" text (gradeCard.js) */
  html.iitm-dark #iitm-gradecard-loading { color: #d6dbe0 !important; }
  /* Some pages (e.g. Payment History) paint .container-fluid light grey in a
     <style> block of their own: let the dark content area show through */
  html.iitm-dark #content .container-fluid { background: transparent !important; }

  /* Boxes (widgets): the title bar, the body and their borders */
  html.iitm-dark .widget-box { background: #171718 !important; border-color: #333336 !important; }
  html.iitm-dark .widget-title,
  html.iitm-dark .modal-header { background: #262628 !important; border-bottom-color: #333336 !important; }
  html.iitm-dark .widget-title h5 { color: #d6dbe0 !important; text-shadow: none !important; }
  html.iitm-dark .widget-title span.icon { border-right-color: #333336 !important; }
  html.iitm-dark .widget-content { background: #171718 !important; border-bottom-color: #333336 !important; color: #d6dbe0; }

  /* Tables: white rows become dark, the black header rows stay black */
  html.iitm-dark table:not(.tt-table) { color: #d6dbe0; }
  html.iitm-dark #content table:not(.tt-table) td { background-color: #171718 !important; color: #d6dbe0 !important; border-color: #333336 !important; }
  html.iitm-dark #content table:not(.tt-table) tr:nth-child(even) > td { background-color: #1e1e20 !important; }
  html.iitm-dark #content table:not(.tt-table), html.iitm-dark #content table:not(.tt-table) th { border-color: #333336 !important; }
  html.iitm-dark table.one tr td,
  html.iitm-dark table.table td { border-color: #333336 !important; }
  html.iitm-dark #content table:not(.tt-table) th:not([style*="background"]) { background-color: #262628 !important; color: #d6dbe0 !important; }
  /* The Basic Details labels (bold, white background in light mode) */
  html.iitm-dark #ctl00_MainContent_tblBasicDetails th,
  html.iitm-dark #ctl00_MainContent_tblBasicDetails th span { background: #171718 !important; color: #e6e9ec !important; }
  html.iitm-dark #ctl00_MainContent_tblBasicDetails td { color: #b9c1c8 !important; }
  /* The course table's header row keeps its dark colour */
  html.iitm-dark #G_ctl00xMainContentxuwgCourseDetails th,
  html.iitm-dark .igg_HeaderCell { background-color: #040405 !important; color: #e6e9ec !important; }

  /* Form controls */
  html.iitm-dark input[type="text"], html.iitm-dark input[type="password"],
  html.iitm-dark input[type="number"], html.iitm-dark input[type="email"],
  html.iitm-dark input[type="search"], html.iitm-dark input[type="date"],
  html.iitm-dark select, html.iitm-dark textarea,
  html.iitm-dark .uneditable-input {
    background-color: #080809 !important;
    color: #e6e9ec !important;
    border-color: #4a545e !important;
  }
  html.iitm-dark input::placeholder, html.iitm-dark textarea::placeholder { color: #7d8791; }
  html.iitm-dark input:disabled, html.iitm-dark select:disabled,
  html.iitm-dark input[readonly] { background-color: #0d0d0e !important; color: #8b949c !important; }
  html.iitm-dark .form-actions, html.iitm-dark .well { background: #171718 !important; border-color: #333336 !important; }
  html.iitm-dark .btn-default, html.iitm-dark .btn:not(.btn-primary):not(.btn-success):not(.btn-danger):not(.btn-info):not(.btn-warning) {
    background-color: #262628 !important;
    background-image: none !important;
    color: #d6dbe0 !important;
    border-color: #4a545e !important;
    text-shadow: none !important;
  }

  /* Popups, dropdowns and alerts */
  html.iitm-dark .modalPopup, html.iitm-dark .modalPopupConfirm,
  html.iitm-dark .modalPopupPickCourses, html.iitm-dark .modal,
  html.iitm-dark .dropdown-menu { background-color: #171718 !important; color: #d6dbe0 !important; border-color: #333336 !important; }
  html.iitm-dark .dropdown-menu > li > a { color: #d6dbe0 !important; }
  html.iitm-dark .dropdown-menu > li > a:hover { background: #262628 !important; color: #fff !important; }
  html.iitm-dark .alert { background-color: #262628 !important; color: #d6dbe0 !important; border-color: #4a545e !important; }

  /* Profile dropdown in the top bar, and its labels */
  html.iitm-dark #uinav ul { background-color: #1f262d !important; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.6); }
  html.iitm-dark #uinav ul a { text-shadow: none !important; }
  html.iitm-dark .st_lbl1 { color: #8b949c !important; }
  html.iitm-dark .st_lbl2 { color: #e6e9ec !important; }

  /* Select boxes, checkboxes and the other form widgets the portal styles itself */
  html.iitm-dark div.selector, html.iitm-dark div.selector span,
  html.iitm-dark div.uploader, html.iitm-dark div.uploader span.filename { background-color: #080809 !important; color: #e6e9ec !important; border-color: #4a545e !important; }
  /* File upload ("Choose File"): the portal draws it from a light image
     sprite and a white button, so both are replaced by flat dark parts of the
     same size (190px wide, 28px high) */
  html.iitm-dark div.uploader {
    background-image: none !important;
    background-color: #080809 !important;
    /* an outline, not a border: the portal's parts add up to exactly the
       190px width, and a border would push the button out of the box */
    border: 0 !important;
    outline: 1px solid #4a545e;
    outline-offset: -1px;
    border-radius: 4px;
  }
  html.iitm-dark div.uploader span.filename {
    height: 26px !important; line-height: 26px !important; margin: 0 0 0 2px !important;
    color: #8b949c !important; border-right-color: #4a545e !important;
  }
  html.iitm-dark div.uploader span.action,
  html.iitm-dark div.uploader span.action * {
    color: #e6e9ec !important;
    -webkit-text-fill-color: #e6e9ec !important;
  }
  /* The real file input is invisible and sits on top to catch the click; make
     sure it stays invisible and its own (black) text can never show through */
  html.iitm-dark div.uploader input[type="file"] { opacity: 0 !important; color-scheme: dark; }
  html.iitm-dark div.uploader span.action {
    background-image: none !important;
    background-color: #262628 !important;
    color: #e6e9ec !important;
    text-shadow: none !important;
    box-sizing: border-box;
    height: 26px !important; line-height: 26px !important; padding: 0 !important;
  }
  html.iitm-dark div.uploader:hover span.action, html.iitm-dark div.uploader.hover span.action,
  html.iitm-dark div.uploader:active span.action { background-color: #333336 !important; }
  html.iitm-dark div.uploader.disabled { opacity: 0.5; }
  html.iitm-dark select option, html.iitm-dark select optgroup { background-color: #080809; color: #e6e9ec; }
  html.iitm-dark .select2-container .select2-choice, html.iitm-dark .select2-drop,
  html.iitm-dark .select2-results, html.iitm-dark .select2-search input,
  html.iitm-dark .select2-container-multi .select2-choices { background: #080809 !important; color: #e6e9ec !important; border-color: #4a545e !important; }
  html.iitm-dark .select2-results .select2-highlighted { background: #2b6a96 !important; color: #fff !important; }
  html.iitm-dark input[type="submit"], html.iitm-dark input[type="button"], html.iitm-dark button:not(.btn-primary):not([id^="iitm-"]) {
    background-color: #262628; color: #e6e9ec; border: 1px solid #4a545e;
  }

  /* ASP.NET pieces: date pickers and calendars, grids (Infragistics),
     validation text and the "please wait" panels */
  html.iitm-dark .ui-widget, html.iitm-dark .ui-widget-content, html.iitm-dark .ui-datepicker,
  html.iitm-dark .ui-dialog, html.iitm-dark .ui-menu, html.iitm-dark .ui-autocomplete { background: #171718 !important; color: #d6dbe0 !important; border-color: #333336 !important; }
  html.iitm-dark .ui-widget-header, html.iitm-dark .ui-state-default { background: #262628 !important; color: #e6e9ec !important; border-color: #333336 !important; }
  html.iitm-dark .ui-state-hover, html.iitm-dark .ui-state-active { background: #2b6a96 !important; color: #fff !important; }
  html.iitm-dark .daystyle, html.iitm-dark .dayheader, html.iitm-dark .othermonth,
  html.iitm-dark .weekend, html.iitm-dark .nextprev, html.iitm-dark .today { background-color: #171718 !important; color: #d6dbe0 !important; }
  html.iitm-dark .othermonth { color: #6b747d !important; }
  html.iitm-dark .st_grid_row td { background-color: #171718 !important; color: #d6dbe0 !important; }
  html.iitm-dark .st_grid_alternate_row td { background-color: #1e1e20 !important; color: #d6dbe0 !important; }
  html.iitm-dark thead.st_grid_header th { background-color: #040405 !important; color: #e6e9ec !important; }
  html.iitm-dark [id*="UpdateProgress"], html.iitm-dark .Loading { background-color: #171718 !important; color: #d6dbe0 !important; }
  html.iitm-dark .modal-body, html.iitm-dark .modal-footer { background-color: #171718 !important; color: #d6dbe0 !important; border-color: #333336 !important; }
  /* Fields whose white background is set inline with !important (e.g. the
     date boxes): a stylesheet can't beat that, so the field is inverted
     instead, which turns white to black and dark text to light */
  html.iitm-dark input[style*="background-color: #FFF" i], html.iitm-dark input[style*="background-color:#FFF" i],
  html.iitm-dark input[style*="background-color: white" i] {
    filter: invert(1) hue-rotate(180deg);
    color: #000000 !important;
  }

  /* The course grid's frame (a white inline border) and the loading box */
  html.iitm-dark #ctl00_MainContent_divGrid { border-color: #333336 !important; }
  html.iitm-dark #divImage { background-color: #171718 !important; }
  /* Select2 (version 4): the closed box, the open list and its search field */
  html.iitm-dark .select2-container--default .select2-selection--single,
  html.iitm-dark .select2-container--default .select2-selection--multiple,
  html.iitm-dark .select2-dropdown { background-color: #080809 !important; border-color: #48484d !important; color: #e6e9ec !important; }
  html.iitm-dark .select2-container--default .select2-selection--single .select2-selection__rendered,
  html.iitm-dark .select2-results__option { color: #e6e9ec !important; background-color: transparent; }
  html.iitm-dark .select2-container--default .select2-search--dropdown .select2-search__field { background-color: #171718 !important; color: #e6e9ec !important; border-color: #48484d !important; }
  html.iitm-dark .select2-container--default .select2-results__option--highlighted[aria-selected],
  html.iitm-dark .select2-container--default .select2-results__option--highlighted { background-color: #2b6a96 !important; color: #fff !important; }
  html.iitm-dark .select2-container--default .select2-results__option[aria-selected=true] { background-color: #262628 !important; }
  html.iitm-dark .select2-container--default .select2-selection--single .select2-selection__arrow b { border-color: #9aa3ab transparent transparent transparent !important; }
  /* Inline-styled white or near-white boxes the server writes (style="background-color:White") */
  html.iitm-dark #content [style*="background-color:White" i], html.iitm-dark #content [style*="background-color: White" i],
  html.iitm-dark #content [style*="background-color:#fff" i], html.iitm-dark #content [style*="background: white" i] { background-color: #171718 !important; color: #d6dbe0 !important; }

  /* The timetable: dark cells in a lighter tint of each slot's colour (the
     colours are generated below), light text, empty slots a plain dark.
     The picture and the print are always drawn in the light colours. */
  html.iitm-dark .tt-table { background: #080809; }
  html.iitm-dark .tt-table th, html.iitm-dark .tt-table td { border-color: #080809 !important; background-color: #262628; color: #f0f3f5 !important; }
  html.iitm-dark .tt-table .tt-header td, html.iitm-dark .tt-table .tt-header th,
  html.iitm-dark .tt-table td.tt-head { background-color: #040405 !important; color: #ffffff !important; }
  html.iitm-dark .tt-table .tt-muted { opacity: 1; color: #c4cbd1 !important; }
  ${ttDarkSlotRules()}

  /* Pages shown inside a frame (the Ticket page's list) have no #content
     panel, so the rules above that start with it don't reach them: there the
     plain page parts and tables are made dark directly */
  html.iitm-dark.iitm-frame, html.iitm-dark.iitm-frame body,
  html.iitm-dark.iitm-frame form, html.iitm-dark.iitm-frame div,
  html.iitm-dark.iitm-frame section, html.iitm-dark.iitm-frame fieldset { background-color: #0d0d0e !important; color: #d6dbe0 !important; }
  html.iitm-dark.iitm-frame .widget-box, html.iitm-dark.iitm-frame .widget-content { background-color: #171718 !important; }
  html.iitm-dark.iitm-frame .widget-title { background-color: #262628 !important; }
  html.iitm-dark.iitm-frame table { background-color: #171718 !important; border-color: #333336 !important; color: #d6dbe0 !important; }
  html.iitm-dark.iitm-frame td { background-color: #171718 !important; color: #d6dbe0 !important; border-color: #333336 !important; }
  html.iitm-dark.iitm-frame tr:nth-child(even) > td { background-color: #1e1e20 !important; }
  html.iitm-dark.iitm-frame th { background-color: #040405 !important; color: #e6e9ec !important; border-color: #333336 !important; }
  html.iitm-dark.iitm-frame a { color: #7cc4ea; }
  html.iitm-dark.iitm-frame [style*="background" i]:not(input):not(select):not(textarea) { background-color: #171718 !important; }

  /* Error pages (404, server error screens): plain pages with light boxes,
     coloured text and a silver rule. The frame rules above darken the boxes;
     this makes every piece of text and line readable on them */
  html.iitm-dark.iitm-error body * { color: #d6dbe0 !important; border-color: #333336 !important; text-shadow: none !important; }
  html.iitm-dark.iitm-error body h1, html.iitm-dark.iitm-error body h2,
  html.iitm-dark.iitm-error body h3, html.iitm-dark.iitm-error body b { color: #e6e9ec !important; }
  html.iitm-dark.iitm-error body a, html.iitm-dark.iitm-error body a * { color: #7cc4ea !important; }
  html.iitm-dark.iitm-error pre, html.iitm-dark.iitm-error code, html.iitm-dark.iitm-error textarea,
  html.iitm-dark.iitm-error body span, html.iitm-dark.iitm-error body font { background-color: transparent !important; }
  html.iitm-dark.iitm-error pre, html.iitm-dark.iitm-error code { background-color: #171718 !important; }
  html.iitm-dark.iitm-error hr { background-color: #333336 !important; color: #333336 !important; border-color: #333336 !important; }

  /* The theme switch itself: pinned to the right edge of the top bar on a
     desktop (the bar is fixed there); on phones and tablets it floats to the right
     end of the strip */
  @media (min-width: 971px) {
    #user-nav > ul > li:has(> #iitm-theme-toggle) { position: absolute !important; right: 0; top: 0; }
  }
  @media (max-width: 970px) {
    #user-nav > ul > li:has(> #iitm-theme-toggle) { float: right !important; margin-left: auto; }
  }
  html.iitm-dark #iitm-theme-toggle { color: #ffcc66 !important; }
  #iitm-theme-toggle .iitm-theme-icon { font-size: 16px; line-height: 1; }

  /* Printing is always on white paper */
  @media print {
    html.iitm-dark body, html.iitm-dark #content { background: #ffffff !important; color: #000000 !important; }
  }
`;
