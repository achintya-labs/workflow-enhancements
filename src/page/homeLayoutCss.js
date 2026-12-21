/**
 * CSS for the home page layout (see homeLayout.js).
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Stylesheet text for the home page layout. */
const HOME_LAYOUT_CSS = `
      /* Basic details: label column and value column */
      #${BASIC_DETAILS_TABLE_ID} {
        display: table !important;
        width: 100% !important;
        white-space: normal !important;
        overflow: visible !important;
      }
      #${BASIC_DETAILS_TABLE_ID} > tbody {
        display: grid !important;
        /* Two tables side by side: label, value, label, value */
        grid-template-columns: max-content 1fr max-content 1fr;
        grid-template-rows: repeat(var(--iitm-half, 7), minmax(var(--iitm-row-h, 30px), auto));
      }
      #${BASIC_DETAILS_TABLE_ID} th,
      #${BASIC_DETAILS_TABLE_ID} td {
        grid-row: var(--iitm-r);
        grid-column: var(--iitm-c);
      }
      /* A divider between the two tables */
      #${BASIC_DETAILS_TABLE_ID} th[style*="--iitm-c: 3"] { border-left: 1px solid #d8d8d8; }
      #${BASIC_DETAILS_TABLE_ID} > tbody > tr { display: contents !important; }
      #${BASIC_DETAILS_TABLE_ID} th,
      #${BASIC_DETAILS_TABLE_ID} td {
        box-sizing: border-box;
        /* Vertically centred; at least as high as a course table row, and
           taller when the text wraps onto more lines */
        display: flex;
        align-items: center;
        min-width: 0;
        height: auto !important;
        padding: 4px 14px !important;
        line-height: 1.3;
        white-space: normal !important;
        overflow-wrap: anywhere;
        text-align: left !important;
        border-bottom: 1px solid #d8d8d8;
      }
      /* Labels: bold black text on white, no black background */
      #${BASIC_DETAILS_TABLE_ID} th {
        background: #ffffff !important;
        color: #000000 !important;
        font-weight: 700 !important;
      }
      #${BASIC_DETAILS_TABLE_ID} th span {
        display: block !important;
        min-width: 0;
        height: auto !important;
        color: #000000 !important;
        font-weight: 700 !important;
      }

      /* Phones: one table. The label column gets a share of the width instead
         of its full text width, so long values keep room to wrap */
      @media (max-width: 767px) {
        #${BASIC_DETAILS_TABLE_ID} > tbody {
          grid-template-columns: minmax(90px, 38%) 1fr;
          grid-template-rows: repeat(var(--iitm-all, 13), minmax(var(--iitm-row-h, 30px), auto));
        }
        #${BASIC_DETAILS_TABLE_ID} th,
        #${BASIC_DETAILS_TABLE_ID} td {
          grid-row: var(--iitm-r1);
          grid-column: var(--iitm-c1);
        }
        #${BASIC_DETAILS_TABLE_ID} th[style*="--iitm-c: 3"] { border-left: 0; }
      }

      /* The row under Basic Details: the timetable card and Course Details side
         by side; they stack when there is not enough room */
      .iitm-home-row { display: flex !important; flex-wrap: wrap; gap: 16px; align-items: flex-start; margin: 0 !important; }
      .iitm-home-row::before, .iitm-home-row::after { display: none !important; }
      .iitm-home-row > [class*="span"] {
        float: none !important;
        width: auto !important;
        margin: 0 !important;
        flex: 1 1 440px;
        min-width: 0;
      }
      /* Each box is as tall as its own content */
      .iitm-home-row .widget-box { margin: 0 !important; }
      .iitm-home-row > .iitm-tt-cards { flex: 3 1 660px; max-width: 980px; min-width: min(660px, 100%); }

      /* Course details: height of the table, not a fixed 378px */
      #${COURSE_GRID_WRAPPER_ID} { height: auto !important; max-height: none !important; }
    `;
