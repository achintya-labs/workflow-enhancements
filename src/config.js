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
const LOGIN_CAPTCHA_ID = "Spncaptcha"; // span holding the captcha text
const LOGIN_INPUT_ID = "txtCaptcha"; // input the user types the captcha into
const LOGIN_CAPTCHA_TEXT_DIV = "dvCaptchaText"; // container showing the captcha
const LOGIN_CAPTCHA_VALID_DIV = "dvCaptchaValid"; // container for captcha validation
const LOGIN_BTN_ID = "Login";
const REFRESH_BTN_ID = "btnRefresh"; // "refresh captcha" button

// Course registration page element IDs
const REG_CAPTCHA_ID = "ctl00_MainContent_Spncaptcha";
const REG_INPUT_ID = "ctl00_MainContent_txtCaptcha";
const REG_CAPTCHA_DIV = "ctl00_MainContent_divcaptcha";

// Course table used by both the grade info and basic info pages
const SHARED_GRID_TABLE_ID = "G_ctl00xMainContentxuwgCourseDetails";

// Source code, linked from the footer
const REPO_URL = "https://github.com/achintya-labs/workflow-enhancements";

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
const GRADE_INFO_PATH = "/student/gradeinfo.aspx";
const REG_COURSES_PATH = "/student/registrationcoursesnew.aspx";
const BASIC_INFO_PATH = "/student/studentbasicinfo.aspx";
const BASIC_INFO_URL = "https://workflow.iitm.ac.in/student/StudentBasicInfo.aspx";

/** Guards against redirecting more than once for the same session error. */
let redirectTriggered = false;
