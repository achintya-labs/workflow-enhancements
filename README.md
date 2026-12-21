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

## Project layout

The content script is split into small files under `src/`. They share one scope and load in the order listed in `manifest.json`; `main.js` runs everything last.

| Folder | What is in it |
| --- | --- |
| `src/core/` | Constants (`config.js`), page detection, DOM and button helpers |
| `src/page/` | Title and favicon, header logo, home page layout |
| `src/features/` | Copy/paste unblocking, JSON exports, grade card PDF |
| `src/login/` | Login page changes, fetch-based login, progress and errors |
| `src/theme/` | Dark mode: the stylesheet and the top-bar switch |
| `src/timetable/` | The timetable card on the home page: built from the course table, with table, PNG and print |
| `src/layout/` | Side menu, footer and the fixed desktop frame |
| `src/mobile/` | Phone and tablet layout (detection, CSS by screen size, menu toggle) |
