/**
 * Timetable: stylesheet. The table and the print rules (the box and its
 * buttons use the portal's own styles).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Stylesheet text for the timetable card (added once by timetablePanel.js). */
const TIMETABLE_CSS = `
  /* The box itself is styled like Course Details (same portal classes); only
     the table needs rules here */
  #iitm-timetable .iitm-tt-tablewrap { overflow-x: auto; }

  /* The timetable */
  .tt-table {
    width: 100%;
    min-width: 640px;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
    background: #ffffff;
    font-size: 11px;
    text-align: center;
  }
  .tt-table th, .tt-table td {
    padding: 3px 2px;
    border: 1px solid #ffffff;
    box-sizing: border-box;
    overflow-wrap: break-word;
    line-height: 1.25;
    vertical-align: middle;
    background: #f4f0eb;
    color: #000000;
  }
  .tt-table .tt-header td, .tt-table .tt-header th { font-weight: 600; }
  .tt-table td.tt-head { font-weight: 700; }
  .tt-table .tt-muted { opacity: 0.55; }
  .tt-table .tt-l-code { font-weight: 700; }
  .tt-table .tt-l-name { font-size: 10px; }
  .tt-table.tt-hide-gn .tt-gn { display: none; }

  /* Printing: only the timetable picture, as large as the page allows */
  #iitm-tt-print { display: none; }
  @media print {
    @page { size: A4 landscape; margin: 10mm; }
    body.iitm-tt-printing > *:not(#iitm-tt-print) { display: none !important; }
    body.iitm-tt-printing { background: #ffffff !important; padding: 0 !important; margin: 0 !important; }
    body.iitm-tt-printing #iitm-tt-print { display: block !important; }
    #iitm-tt-print h2 { margin: 0 0 4mm; text-align: center; font-size: 18px; }
    #iitm-tt-print img {
      display: block;
      width: 277mm;
      max-width: none;
      height: auto;
      max-height: 172mm;
      object-fit: contain;
      object-position: top center;
    }
  }
  /* If the print dialog is set to portrait, turn the picture so it still
     fills the page instead of using only its top half */
  @media print and (orientation: portrait) {
    #iitm-tt-print { height: 275mm; overflow: hidden; }
    #iitm-tt-print h2 { display: none; }
    #iitm-tt-print img {
      width: 275mm;
      max-height: none;
      transform: rotate(90deg) translateY(-100%);
      transform-origin: top left;
    }
  }
`;
