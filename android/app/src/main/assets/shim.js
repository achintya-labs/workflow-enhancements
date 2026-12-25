// Runs before the extension's scripts, inside the portal page (see MainActivity.java).
// A WebView has no extension API and ignores file downloads and printing, so this
// file supplies what the scripts expect. "%EXTENSION_URL%" is filled in by the app.

// Extension API: the scripts only use it to find the bundled font (layout/font.js)
var chrome = { runtime: { getURL: function (path) { return "%EXTENSION_URL%" + path; } } };

// Messages to the app go through AndroidBridge (added by MainActivity.java)
function sendToApp(message) {
  if (typeof AndroidBridge !== "undefined") AndroidBridge.postMessage(JSON.stringify(message));
}

// Downloads: the scripts save files by clicking a hidden <a download href="blob:...">
// link, which a WebView ignores. Read the file here and hand it to the app to save.
var originalAnchorClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () {
  var link = this;
  if (!link.download || link.href.indexOf("blob:") !== 0) {
    return originalAnchorClick.call(link);
  }
  // Both are read now: the scripts free the blob address right after clicking
  var name = link.download;
  var request = fetch(link.href);
  request.then(function (response) { return response.blob(); }).then(function (blob) {
    var reader = new FileReader();
    reader.onload = function () {
      // "data:<type>;base64,<data>": keep the data part
      sendToApp({ type: "save", name: name, mime: blob.type, data: String(reader.result).split(",")[1] });
    };
    reader.readAsDataURL(blob);
  });
};

// Printing (the timetable's Print button): ask the app to open Android's print dialog
window.print = function () { sendToApp({ type: "print" }); };
