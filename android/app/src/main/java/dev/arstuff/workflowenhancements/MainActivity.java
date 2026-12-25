package dev.arstuff.workflowenhancements;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.Process;
import android.os.ParcelFileDescriptor;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.widget.Toast;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Set;

/**
 * The whole app: one full-screen WebView that opens the portal and runs the
 * browser extension's content scripts in it, exactly as the extension does.
 *
 * The scripts come from the app's assets (a copy of manifest.json, src/ and
 * fonts/, made by the copyExtension task in app/build.gradle). Their order is
 * read from the manifest, so adding a script there needs no change here.
 */
public class MainActivity extends Activity {

    // --- Constants ---------------------------------------------------------

    /** Page the app opens: the login page (the server only serves it to Firefox). */
    private static final String START_URL = "https://workflow.iitm.ac.in/student/Authenticate.aspx";

    /** The only origin the scripts run on, like "matches" in manifest.json. */
    private static final String PORTAL_ORIGIN = "https://workflow.iitm.ac.in";

    /**
     * Sent instead of the WebView's own user agent: the portal shows its
     * login page only to Firefox (the browser extension does the same with
     * rules.json).
     */
    private static final String FIREFOX_USER_AGENT =
            "Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0";

    /**
     * Address that stands for the extension's own files. The scripts ask for
     * it through the chrome.runtime.getURL shim below, and
     * shouldInterceptRequest answers from the assets.
     */
    private static final String EXTENSION_URL = "https://extension.invalid/";

    /** Name the page's scripts use to send messages to this app (see assets/shim.js). */
    private static final String BRIDGE_NAME = "AndroidBridge";

    /** Address of the Retry link on the error page; never loaded, only caught. */
    private static final String RETRY_URL = "app-retry:now";

    /**
     * Page shown when the portal cannot be reached. Its Retry link uses the
     * RETRY_URL address, which shouldOverrideUrlLoading catches.
     */
    private static final String ERROR_PAGE =
            "<html><head><meta name='viewport' content='width=device-width, initial-scale=1'></head>"
            + "<body style='margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;"
            + "justify-content:center;background:#2f353f;color:#e6e9ec;font-family:sans-serif'>"
            + "<h2>Cannot connect</h2><p>Check your internet connection.</p>"
            + "<a href='" + RETRY_URL + "' style='padding:10px 24px;background:#4caf50;color:#fff;border-radius:4px;"
            + "text-decoration:none'>Retry</a></body></html>";

    /** Extra on the launch intent: the page to open instead of START_URL (used by restartApp). */
    private static final String EXTRA_URL = "url";

    private WebView webView;
    private SwipeRefreshLayout swipeRefresh;

    /** The page that failed to load, opened again by Retry. */
    private String failedUrl = START_URL;

    /** True while the "Cannot connect" page is on screen. */
    private boolean showingError = false;

    // --- Lifecycle ---------------------------------------------------------

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        // Pulling down at the top of the page reloads it. The WebView is the
        // only child; the gesture applies only while it is scrolled to the top.
        swipeRefresh = new SwipeRefreshLayout(this);
        swipeRefresh.addView(webView);
        swipeRefresh.setOnChildScrollUpCallback((parent, child) -> webView.getScrollY() > 0);
        swipeRefresh.setOnRefreshListener(this::reload);
        setContentView(swipeRefresh);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        // localStorage and sessionStorage: the scripts keep the theme choice,
        // the session timer and the return address there
        settings.setDomStorageEnabled(true);
        settings.setUserAgentString(FIREFOX_USER_AGENT);

        // Links stay inside the app, and the extension's font is served
        // from the assets
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return extensionFile(request.getUrl().toString());
            }

            // Retry link on the error page: a full restart, see reload()
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!RETRY_URL.equals(request.getUrl().toString())) return false;
                reload();
                return true;
            }

            // A page started loading: the error page, if shown, is gone
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                if (url.startsWith("http")) showingError = false;
            }

            // Done loading (or failed): stop the pull-down spinner
            @Override
            public void onPageFinished(WebView view, String url) {
                swipeRefresh.setRefreshing(false);
            }

            // The page itself could not be loaded (no network, address not found, timeout)
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showCannotConnect(request.getUrl().toString());
            }

            // The server answered "not found" for the page itself
            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() == 404) {
                    showCannotConnect(request.getUrl().toString());
                }
            }
        });

        // Receives the downloads and print requests the page's scripts send
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(webView, BRIDGE_NAME, Collections.singleton(PORTAL_ORIGIN),
                    (view, message, sourceOrigin, isMainFrame, replyProxy) -> handleBridgeMessage(message.getData()));
        }

        // Run the scripts in every frame of the portal before the page's own
        // scripts, like "run_at": "document_start" and "all_frames" do
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            Set<String> origins = Collections.singleton(PORTAL_ORIGIN);
            WebViewCompat.addDocumentStartJavaScript(webView, buildContentScript(), origins);
        }

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(startPage());
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    /** Back goes to the previous page; only at the first page does it leave the app. */
    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    /**
     * Replaces the failed page with a plain "Cannot connect" page.
     * @param url  address that failed, opened again by the Retry link
     */
    private void showCannotConnect(String url) {
        failedUrl = url;
        showingError = true;
        webView.loadDataWithBaseURL(null, ERROR_PAGE, "text/html", "UTF-8", null);
    }

    // --- Reloading ---------------------------------------------------------

    /**
     * Page to open at start: the one a restart asked for, if it is on the
     * portal, otherwise the login page.
     * @return the address to load
     */
    private String startPage() {
        String url = getIntent().getStringExtra(EXTRA_URL);
        return url != null && url.startsWith(PORTAL_ORIGIN + "/") ? url : START_URL;
    }

    /**
     * Reloads the page. Normally a plain reload. When the page failed to
     * load, the app restarts instead: the WebView remembers a failed address
     * lookup for as long as the app's process lives (and has no way to
     * forget it), so only a new process can find a host that has just become
     * reachable, such as a portal that is only visible inside the network.
     */
    private void reload() {
        if (!showingError) {
            webView.reload();
            return;
        }
        // Cookies are saved to disk lazily; make sure the login survives the restart
        CookieManager.getInstance().flush();
        Intent restart = getPackageManager().getLaunchIntentForPackage(getPackageName());
        restart.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        restart.putExtra(EXTRA_URL, failedUrl);
        startActivity(restart);
        Process.killProcess(Process.myPid());
    }

    // --- Downloads and printing --------------------------------------------

    /**
     * Handles a message from the page's scripts: save a file or print.
     * @param json  {"type":"save","name":...,"mime":...,"data":base64} or {"type":"print"}
     */
    private void handleBridgeMessage(String json) {
        try {
            JSONObject message = new JSONObject(json);
            if ("save".equals(message.getString("type"))) {
                saveToDownloads(message.getString("name"), message.getString("mime"), message.getString("data"));
            } else if ("print".equals(message.getString("type"))) {
                printPage();
            }
        } catch (Exception e) {
            Toast.makeText(this, "Could not complete that: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    /**
     * Saves a file in the phone's Downloads folder (no permission needed from Android 10).
     * @param name    file name
     * @param mime    file type, e.g. "application/json"
     * @param base64  file contents
     */
    private void saveToDownloads(String name, String mime, String base64) throws IOException {
        ContentValues values = new ContentValues();
        values.put(MediaStore.Downloads.DISPLAY_NAME, name);
        values.put(MediaStore.Downloads.MIME_TYPE, mime);
        values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
        if (uri == null) throw new IOException("Downloads is not available");
        try (OutputStream out = getContentResolver().openOutputStream(uri)) {
            out.write(Base64.decode(base64, Base64.DEFAULT));
        }
        Toast.makeText(this, "Saved to Downloads: " + name, Toast.LENGTH_LONG).show();
    }

    /**
     * Opens Android's print dialog for the page (it can also save as PDF).
     * The page's scripts wait for an "afterprint" event to tidy up, which a
     * WebView never sends, so it is sent here when the print job ends.
     */
    private void printPage() {
        PrintManager printManager = (PrintManager) getSystemService(PRINT_SERVICE);
        PrintDocumentAdapter pageAdapter = webView.createPrintDocumentAdapter("Timetable");
        printManager.print("Timetable", new PrintDocumentAdapter() {
            @Override
            public void onStart() { pageAdapter.onStart(); }

            @Override
            public void onLayout(PrintAttributes oldAttributes, PrintAttributes newAttributes,
                                 CancellationSignal cancel, LayoutResultCallback callback, Bundle extras) {
                pageAdapter.onLayout(oldAttributes, newAttributes, cancel, callback, extras);
            }

            @Override
            public void onWrite(android.print.PageRange[] pages, ParcelFileDescriptor destination,
                                CancellationSignal cancel, WriteResultCallback callback) {
                pageAdapter.onWrite(pages, destination, cancel, callback);
            }

            @Override
            public void onFinish() {
                pageAdapter.onFinish();
                webView.evaluateJavascript("window.dispatchEvent(new Event('afterprint'))", null);
            }
        }, null);
    }

    // --- Extension files ---------------------------------------------------

    /**
     * Joins the content scripts, in the order manifest.json lists them, into
     * one script (they share one scope, so one script behaves the same).
     * The script is wrapped in a function: an extension's scripts live in
     * their own private scope, but here they would otherwise add every
     * constant and function to the page's globals, where they could clash
     * with the portal's own.
     * @return the shim followed by every script, inside one function
     */
    private String buildContentScript() {
        StringBuilder script = new StringBuilder("(function () {\n");
        try {
            script.append(readAsset("shim.js").replace("%EXTENSION_URL%", EXTENSION_URL)).append('\n');
            JSONObject manifest = new JSONObject(readAsset("manifest.json"));
            JSONArray files = manifest.getJSONArray("content_scripts").getJSONObject(0).getJSONArray("js");
            for (int i = 0; i < files.length(); i++) {
                script.append(readAsset(files.getString(i))).append('\n');
            }
        } catch (Exception e) {
            throw new IllegalStateException("Could not read the extension scripts", e);
        }
        return script.append("})();").toString();
    }

    /**
     * Answers a request for one of the extension's files (the font).
     * @param url  requested address
     * @return the file, or null for any other address (the WebView loads it itself)
     */
    private WebResourceResponse extensionFile(String url) {
        if (!url.startsWith(EXTENSION_URL)) return null;
        try {
            InputStream file = getAssets().open(url.substring(EXTENSION_URL.length()));
            // The portal is another origin, so the font needs this header to load
            WebResourceResponse response = new WebResourceResponse("font/woff2", null, file);
            response.setResponseHeaders(Collections.singletonMap("Access-Control-Allow-Origin", "*"));
            return response;
        } catch (IOException e) {
            return null;
        }
    }

    /**
     * Reads a text file from the assets.
     * @param path  path inside the assets, e.g. "src/main.js"
     * @return the file's text
     */
    private String readAsset(String path) throws IOException {
        try (InputStream in = getAssets().open(path)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int n;
            while ((n = in.read(buffer)) > 0) out.write(buffer, 0, n);
            return out.toString(StandardCharsets.UTF_8.name());
        }
    }
}
