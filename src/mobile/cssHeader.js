/**
 * Mobile CSS for the header and user bar (up to 970px) and the 16px input text
 * that stops browsers zooming in on focus.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/** Mobile stylesheet part: header and inputs. */
const MOBILE_CSS_HEADER = `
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
        width: 32% !important;
        max-width: 130px;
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
