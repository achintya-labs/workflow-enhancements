/**
 * A falling counter in the top bar, next to the light/dark switch, showing
 * how long is left before the portal signs you out for inactivity.
 *
 * The portal does not say how long its session lasts, so the length is an
 * assumption (SESSION_TIMEOUT_MINUTES in config.js, 20 minutes is the
 * ASP.NET default). The clock restarts whenever the page is loaded or the
 * page talks to the server in the background (an update panel or a fetch).
 * The deadline is shared between tabs through local storage, and the latest
 * deadline wins: activity in one tab keeps the session alive for all of them.
 *
 * Part of the Workflow Enhancements content script. Files are loaded in the
 * order listed in manifest.json and share one scope.
 */

const SESSION_TIMER_ID = "iitm-session-timer";

/** Local storage key holding the latest deadline seen by any tab. */
const SESSION_DEADLINE_KEY = "iitm-session-deadline";

/** When the session runs out (ms since 1970). Only ever moves forward. */
let sessionDeadline = 0;

/**
 * Moves the deadline forward to `value` if that is later than the one held,
 * and shares it with the other tabs. A later deadline always wins.
 * @param {number} value
 */
function adoptSessionDeadline(value) {
  if (value > sessionDeadline) sessionDeadline = value;
  try {
    const stored = Number(localStorage.getItem(SESSION_DEADLINE_KEY)) || 0;
    if (sessionDeadline > stored) localStorage.setItem(SESSION_DEADLINE_KEY, String(sessionDeadline));
  } catch (e) {
    /* storage not available: this tab keeps its own countdown */
  }
}

/** Restarts the countdown (the server was just contacted). */
function resetSessionTimer() {
  adoptSessionDeadline(Date.now() + SESSION_TIMEOUT_MINUTES * 60 * 1000);
}

/** Takes over a later deadline that another tab has stored. */
function readSharedSessionDeadline() {
  try {
    adoptSessionDeadline(Number(localStorage.getItem(SESSION_DEADLINE_KEY)) || 0);
  } catch (e) {
    /* storage not available */
  }
}

// This page load itself was a request to the server
resetSessionTimer();

/**
 * Starts the clock that updates the counter every second, and watches for
 * background requests to the portal (they keep the session alive, so they
 * restart the countdown). Call once, from the top window.
 */
function setupSessionTimer() {
  setInterval(updateSessionTimer, 1000);
  // Another tab's activity arrives as a storage event; a tab that was in the
  // background may have missed some, so look again when it is shown
  window.addEventListener("storage", (e) => {
    if (e.key === SESSION_DEADLINE_KEY) {
      adoptSessionDeadline(Number(e.newValue) || 0);
      updateSessionTimer();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      readSharedSessionDeadline();
      updateSessionTimer();
    }
  });
  if (typeof PerformanceObserver === "undefined") return;
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const background = entry.initiatorType === "xmlhttprequest" || entry.initiatorType === "fetch";
        if (background && entry.name.startsWith(window.location.origin)) resetSessionTimer();
      }
    }).observe({ type: "resource", buffered: false });
  } catch (e) {
    /* not supported: the counter then restarts on page loads only */
  }
}

/** Adds the counter (once) in front of the light/dark switch. */
function addSessionTimer() {
  const toggle = document.getElementById(THEME_TOGGLE_ID);
  if (!toggle || !toggle.parentElement || document.getElementById(SESSION_TIMER_ID)) return;

  if (!document.getElementById("iitm-session-timer-style")) {
    const style = document.createElement("style");
    style.id = "iitm-session-timer-style";
    style.textContent = `
      #user-nav li:has(> #${THEME_TOGGLE_ID}) { display: flex !important; align-items: center; }
      #${SESSION_TIMER_ID} {
        padding: 0 8px;
        font-size: 11px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        color: #d0d5da;
        cursor: default;
      }
      #${SESSION_TIMER_ID}.iitm-session-warn { color: #ffcc66; }
      #${SESSION_TIMER_ID}.iitm-session-low { color: #ff7b72; font-weight: bold; }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  const timer = document.createElement("span");
  timer.id = SESSION_TIMER_ID;
  timer.title = "Time left before the portal signs you out for inactivity (assumed to be " +
    SESSION_TIMEOUT_MINUTES + " minutes). It restarts when the page talks to the server.";
  toggle.parentElement.insertBefore(timer, toggle);
  updateSessionTimer();
}

/** Writes the time left into the counter and colours it as it runs low. */
function updateSessionTimer() {
  readSharedSessionDeadline();
  const timer = document.getElementById(SESSION_TIMER_ID);
  if (!timer) return;
  const left = Math.max(0, Math.round((sessionDeadline - Date.now()) / 1000));
  const text = left === 0
    ? "Session expired"
    : "Session " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  if (timer.textContent !== text) timer.textContent = text;
  timer.classList.toggle("iitm-session-warn", left > 60 && left <= 300);
  timer.classList.toggle("iitm-session-low", left <= 60);
}
