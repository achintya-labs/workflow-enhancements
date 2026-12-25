# Workflow Enhancements

A Firefox extension that adds QoL features to the IITM Workflow portal.

## Features

- Gets rid of the insecure captcha which only affects humans and not bots
- Redirects automatically if session is still signed in
- Brings back enter to login
- Enables text selection, copy and paste
- Opens student login on same page instead of a seperate window
- Allows exporting courses/grades and current semester courses as JSON
- Sets a clear page title (Workflow-IITM) with the IITM favicon
- Dark mode, switched with a sun/moon button in the top bar (follows the system setting until you press it)
- Builds a weekly timetable from your courses (Image and Print buttons; nothing is saved)
- Cleaned up the view for mobile and tablet

## Privacy

The extension only runs on `workflow.iitm.ac.in`. It collects no data and sends nothing anywhere. Since this repo contains only a few files, you are free to audit it with your favourite agent.

## Install

- **Firefox Add-ons store:** the usual way. Updates arrive automatically once Mozilla has reviewed them, which can take a few days.
- **GitHub Releases:** every version is also published here as a signed `.xpi`, available within minutes of the release and before the store listing is approved. Open the `.xpi` in Firefox to install it.
- **Chrome and other Chromium browsers (Edge, Brave, ...):** there is no store listing, so install the zip by hand. The extension is unsigned and does not update itself, so repeat these steps for each new version.
  1. Download `workflow-enhancements-<version>.zip` from the [latest GitHub Release](https://github.com/achintya-labs/workflow-enhancements/releases/latest) and unzip it into a folder you will keep (the browser reads the extension from there, so do not delete it).
  2. Open `chrome://extensions` (`edge://extensions` in Edge) and turn on **Developer mode**.
  3. Click **Load unpacked** and choose the unzipped folder.
  4. To update, unzip the new version over the same folder and click the reload icon on the extension's card.

  The browser may show a "developer mode extensions" notice at startup. That is expected for extensions installed this way. To run straight from a clone of this repo instead, choose the repo folder in step 3; the browser warns about the unused `browser_specific_settings` key, which is harmless.

## Android app (work in progress)

`android/` holds a minimal Android app: one WebView that opens the portal with a Firefox user agent and runs the same content scripts as the extension (read from `manifest.json`, so there is one copy of the code). There is no CI build or release for it yet. To try it, open `android/` in Android Studio and run it on a device. File exports are saved to the phone's Downloads folder, and the timetable's Print button opens Android's print dialog (which can save a PDF); both work through a small script, `android/app/src/main/assets/shim.js`. Not handled yet: file uploads and an app icon. The folder is left out of the Firefox and Chromium release packages.

## Project layout

The content script is split into small files under `src/`. They share one scope and load in the order listed in `manifest.json`; `main.js` runs everything last.

| Folder | What is in it |
| --- | --- |
| `src/core/` | Constants (`config.js`, all shared names, keys and timings), page detection, DOM and button helpers |
| `src/page/` | Title and favicon, header logo, home page layout |
| `src/features/` | Copy/paste unblocking, JSON exports, grade card PDF |
| `src/login/` | Login page changes, fetch-based login, progress and errors |
| `src/theme/` | Dark mode: the stylesheet and the top-bar switch |
| `src/timetable/` | The timetable card on the home page: built from the course table, with table, PNG and print |
| `src/layout/` | Side menu, footer and the fixed desktop frame |
| `src/mobile/` | Phone and tablet layout (detection, CSS by screen size, menu toggle) |

### Firefox-only login page

The portal sends the login page only to Firefox: any other `User-Agent` gets a "Please use Mozilla Firefox Browser" notice and no form. Pages after login do not check. `rules.json` holds two static `declarativeNetRequest` rules (no script), for main page loads only:

1. `/student/` is redirected to `/student/Authenticate.aspx`, which serves the same login page. (`/student` needs no rule: the server already redirects it to `/student/`.)
2. A request to `Authenticate.aspx` gets its `User-Agent` header set to a Firefox string.

Both match with plain URL prefixes, no regular expressions. A static rule cannot tell which browser it runs in, so real Firefox also sends the fixed string on the login page. JSON cannot hold comments, so the details are here.
