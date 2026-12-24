/**
 * Constants shared by all other scripts: element IDs, URLs and page paths.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// Login page element IDs
const LOGIN_CAPTCHA_HIDDEN_ID = "HiddenCaptcha"; // hidden field the server compares the input with
const LOGIN_INPUT_ID = "txtCaptcha"; // captcha input (hidden from the user)
const LOGIN_CAPTCHA_TEXT_DIV = "dvCaptchaText"; // container showing the captcha
const LOGIN_CAPTCHA_VALID_DIV = "dvCaptchaValid"; // container for captcha validation
const LOGIN_BTN_ID = "Login"; // the login submit button
const LOGIN_REMEMBER_ID = "chkRemember"; // "Remember me" checkbox (removed)
const REFRESH_BTN_ID = "btnRefresh"; // "refresh captcha" button

// Course registration page element IDs
const REG_CAPTCHA_ID = "ctl00_MainContent_Spncaptcha";
const REG_INPUT_ID = "ctl00_MainContent_txtCaptcha";
const REG_CAPTCHA_DIV = "ctl00_MainContent_divcaptcha";

// Course table used by both the grade info and basic info pages
const SHARED_GRID_TABLE_ID = "G_ctl00xMainContentxuwgCourseDetails";

// Academic calendar table on the student home page (removed, it is always empty)
const CALENDAR_TABLE_ID = "ctl00_MainContent_calAcad";

// Student home page tables
const BASIC_DETAILS_TABLE_ID = "ctl00_MainContent_tblBasicDetails";
const COURSE_GRID_WRAPPER_ID = "ctl00_MainContent_divGrid"; // box around the course table

// Grade card page: the portal shows the PDF inside this iframe
const GRADE_CARD_FRAME_ID = "IFReport";
const GRADE_CARD_PDF_ID = "iitm-gradecard-pdf"; // the PDF viewer we put in the page

// Source code, linked from the footer
const REPO_URL = "https://github.com/achintya-labs/workflow-enhancements";

// Favicon and tab title used on every portal page
const FAVICON_URL = "https://www.iitm.ac.in/themes/custom/iitm/favicon.ico";
const PAGE_TITLE = "Workflow - IITM";

// Colours of the download buttons: the portal's dark header colour
const BUTTON_COLOR = "#1f262d";
const BUTTON_HOVER_COLOR = "#2e363f";
const BUTTON_BORDER_COLOR = "#0f1317";

// Paths (lowercase) that count as the login page
const LOGIN_PATHS = new Set([
  "/student",
  "/student/",
  "/student/authenticate.aspx"
]);
// Page paths, lowercase, compared with location.pathname
const GRADE_INFO_PATH = "/student/gradeinfo.aspx";
const REG_COURSES_PATH = "/student/registrationcoursesnew.aspx";
const BASIC_INFO_PATH = "/student/studentbasicinfo.aspx";
const GRADE_CARD_PATH = "/student/studentgradecarddetails.aspx";
// Full address of the home page, used by the "Current Registration" menu entry
const BASIC_INFO_URL = "https://workflow.iitm.ac.in/student/StudentBasicInfo.aspx";

// How long the portal keeps a session without activity, for the counter in
// the top bar (layout/sessionTimer.js). The portal does not say: 20 minutes is
// the ASP.NET default. Change it here if the real value is different.
const SESSION_TIMEOUT_MINUTES = 20;

// Login form submission (see loginSubmit.js)
const LOGIN_FORM_ID = "form1"; // the ASP.NET form that contains the login fields
const LOGIN_ERROR_ID = "divError"; // the portal's own error/message area
const LOGIN_LABEL_ERROR_ID = "lblError"; // label the server puts error text in
// Text (including the portal's own typo) the server returns when a session
// from this browser is still open
const SESSION_ERROR_TEXT = "Already one session currenctly available in this browser";
const LOGIN_REQUEST_TIMEOUT_MS = 5 * 60 * 1000; // give the login request up to 5 minutes
const SESSION_CHECK_TIMEOUT_MS = 30 * 1000; // quick "am I already logged in?" check

/** Guards against redirecting more than once for the same session error. */
let redirectTriggered = false;

/** Id of the "Current Registration" entry added to the side menu. */
const CURRENT_REGISTRATION_ITEM_ID = "iitm-current-registration";
