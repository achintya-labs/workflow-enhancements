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

// ---------------------------------------------------------------------------
// Constants moved here from the individual files (names, keys and timings)
// ---------------------------------------------------------------------------

// From src/core/sessionRedirect.js
/** Address of the login page. */
const LOGIN_URL = "https://workflow.iitm.ac.in/student/";
/** Session-storage key holding the page the user was on when logged out. */
const RETURN_URL_KEY = "iitm-return-url";
/** Session-storage key for the loop guard, see justRedirectedFromHere. */
const RETURN_GUARD_KEY = "iitm-redirect-guard";
/** How long (ms) the loop guard stays active after a redirect. */
const RETURN_GUARD_MS = 2 * 60 * 1000;
/** How long to wait after the page loads before deciding it is blank (ms). */
const BLANK_PAGE_GRACE_MS = 1500;

// From src/page/nptelFrame.js
/** Path of the frame's page, lowercase. */
const NPTEL_FRAME_PATH = "/student/nptelcoursesdetails.aspx";

// From src/page/amounts.js
/** Payment History page path (the portal spells it "Histroy"). */
const PAYMENT_HISTORY_PATH = "/student/paymenthistroy.aspx";

// From src/layout/sessionTimer.js
/** Id of the session counter element in the top bar. */
const SESSION_TIMER_ID = "iitm-session-timer";
/** Local storage key holding the latest deadline seen by any tab. */
const SESSION_DEADLINE_KEY = "iitm-session-deadline";

// From src/layout/menuGroups.js
/** Entries kept at the top, outside any group (by the id of their <li>). */
const MENU_TOP_IDS = [CURRENT_REGISTRATION_ITEM_ID, "ctl00_UlTaskStatus"];
/** Entry shown last, in the "Other" group. */
const MENU_LAST_ID = "ctl00_UIMobilevaliation";
/** Class of the non-clickable group headings in the menu. */
const MENU_HEADING_CLASS = "iitm-menu-heading";
/** Class of menu entries hidden by the filter box. */
const MENU_FILTERED_CLASS = "iitm-filtered";
/** Id of the menu filter text box. */
const MENU_FILTER_BOX_ID = "iitm-menu-filter-box";

// From src/mobile/detect.js
/** Ids of our two stylesheets, in the order they should end up at the end of <head>. */
const OUR_STYLE_IDS = ["width-fixes-style", "mobile-fixes-style"];

// From src/layout/font.js
/** Font stack: Inter first, then the system's own UI font if it cannot load. */
const FONT_STACK = '"Inter", system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// From src/layout/pageTitle.js
/** Id of the title this file adds. */
const PAGE_TITLE_ID = "iitm-page-title";

// From src/timetable/timetableImage.js
/** Picture pixels per screen pixel (3 keeps text sharp when zoomed or printed). */
const TT_IMAGE_SCALE = 3;

// From src/theme/theme.js
/** Local storage key holding the user's choice: "dark" or "light". */
const THEME_STORAGE_KEY = "iitm-theme";
/** Class on <html> that turns dark mode on. */
const THEME_CLASS = "iitm-dark";
/** Id of the switch in the top bar. */
const THEME_TOGGLE_ID = "iitm-theme-toggle";

// From src/timetable/timetableData.js
/** Local storage key of earlier versions, which saved the timetable; cleared on load. */
const TT_OLD_STORAGE_KEY = "iitm-timetable-v1";
