/**
 * Page detection: which portal page is open. All comparisons ignore letter case,
 * because the portal mixes e.g. "StudentBasicInfo.aspx" and "studentbasicinfo.aspx".
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

/**
 * Returns the current URL path in lowercase so comparisons are
 * case-insensitive (the portal mixes e.g. "StudentBasicInfo.aspx" and
 * "studentbasicinfo.aspx").
 * @returns {string}
 */
function currentPathLower() {
  return window.location.pathname.toLowerCase();
}

/**
 * True on the site's landing page (workflow.iitm.ac.in without a subpath).
 * @returns {boolean}
 */
function isBaseDomainRoot() {
  const p = currentPathLower();
  return p === "" || p === "/" || p === "/default.aspx" || p === "/index.aspx";
}

/**
 * True on the student login page.
 * @returns {boolean}
 */
function isLoginPage() {
  return LOGIN_PATHS.has(currentPathLower());
}

/**
 * True on the grade info page.
 * @returns {boolean}
 */
function isGradeInfoPage() {
  return currentPathLower() === GRADE_INFO_PATH;
}

/**
 * True on the course registration page.
 * @returns {boolean}
 */
function isRegistrationCoursesPage() {
  return currentPathLower() === REG_COURSES_PATH;
}

/**
 * True on the grade card page.
 * @returns {boolean}
 */
function isGradeCardPage() {
  return currentPathLower() === GRADE_CARD_PATH;
}

/**
 * True on the student basic info page.
 * @returns {boolean}
 */
function isStudentBasicInfoPage() {
  return currentPathLower() === BASIC_INFO_PATH;
}
