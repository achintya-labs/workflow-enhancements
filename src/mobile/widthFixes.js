/**
 * Fixes that depend only on window width (any device): dark page background
 * and the login box layout.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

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
      html:not(.iitm-error) { background: #2e363f !important; }
      html:not(.iitm-error) body { background: transparent !important; }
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
