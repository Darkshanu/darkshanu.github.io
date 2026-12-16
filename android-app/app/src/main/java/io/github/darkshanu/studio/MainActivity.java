package io.github.darkshanu.studio;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {

    private static final String HOST = "darkshanu.github.io";
    private static final String APP_URL = "https://" + HOST + "/studio/?apk=1";
    private static final int FILE_CHOOSER_REQ = 1001;

    private WebView webView;
    private LinearLayout splashOverlay;
    private LinearLayout offlineOverlay;
    private ValueCallback<Uri[]> filePathCallback;
    private boolean hasMainFrameError = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        if (window != null) {
            window.setStatusBarColor(Color.parseColor("#030712"));
            window.setNavigationBarColor(Color.parseColor("#030712"));
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#030712"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#030712"));
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUserAgentString(settings.getUserAgentString() + " DarkshanuAIApp/2.1");

        webView.addJavascriptInterface(new AndroidBlobSaver(), "AndroidBlobSaver");

        splashOverlay = buildSplashOverlay();
        offlineOverlay = buildOfflineOverlay();

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return true;
                String host = uri.getHost();
                String path = uri.getPath();

                if (HOST.equalsIgnoreCase(host)) {
                    return path == null || !path.startsWith("/studio");
                }

                if (host != null && host.toLowerCase().contains("github.com")) {
                    return true;
                }

                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                injectBlobDownloadHook();
                if (!hasMainFrameError) {
                    splashOverlay.setVisibility(View.GONE);
                    offlineOverlay.setVisibility(View.GONE);
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    hasMainFrameError = true;
                    splashOverlay.setVisibility(View.GONE);
                    offlineOverlay.setVisibility(View.VISIBLE);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                    WebView webView,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    startActivityForResult(intent, FILE_CHOOSER_REQ);
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
            if (url != null && url.startsWith("blob:")) {
                return;
            }
            if (url != null && url.startsWith("http")) {
                try {
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                    if (dm != null) dm.enqueue(req);
                    Toast.makeText(this, "Downloading file...", Toast.LENGTH_SHORT).show();
                } catch (Exception ignored) {
                }
            }
        });

        root.addView(webView);
        root.addView(splashOverlay);
        root.addView(offlineOverlay);
        setContentView(root);

        hasMainFrameError = false;
        webView.loadUrl(APP_URL);
    }

    private LinearLayout buildSplashOverlay() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(Color.parseColor("#030712"));
        box.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        TextView title = new TextView(this);
        title.setText("Darkshanu AI");
        title.setTextColor(Color.WHITE);
        title.setTextSize(26);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setGravity(Gravity.CENTER);

        TextView subtitle = new TextView(this);
        subtitle.setText("One AI for Everything");
        subtitle.setTextColor(Color.parseColor("#22d3ee"));
        subtitle.setTextSize(13);
        subtitle.setGravity(Gravity.CENTER);
        subtitle.setPadding(0, dp(6), 0, dp(20));

        ProgressBar spinner = new ProgressBar(this);

        box.addView(title);
        box.addView(subtitle);
        box.addView(spinner);
        return box;
    }

    private LinearLayout buildOfflineOverlay() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(Color.parseColor("#030712"));
        box.setPadding(dp(28), dp(28), dp(28), dp(28));
        box.setVisibility(View.GONE);
        box.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        TextView title = new TextView(this);
        title.setText("Connection Required");
        title.setTextColor(Color.WHITE);
        title.setTextSize(20);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setGravity(Gravity.CENTER);

        TextView desc = new TextView(this);
        desc.setText("Please connect to the internet and tap Retry.");
        desc.setTextColor(Color.parseColor("#94a3b8"));
        desc.setTextSize(14);
        desc.setGravity(Gravity.CENTER);
        desc.setPadding(0, dp(8), 0, dp(20));

        TextView retry = new TextView(this);
        retry.setText("Retry");
        retry.setTextColor(Color.WHITE);
        retry.setTextSize(14);
        retry.setTypeface(Typeface.DEFAULT_BOLD);
        retry.setBackgroundColor(Color.parseColor("#0891b2"));
        retry.setPadding(dp(28), dp(12), dp(28), dp(12));
        retry.setOnClickListener(v -> {
            hasMainFrameError = false;
            offlineOverlay.setVisibility(View.GONE);
            splashOverlay.setVisibility(View.VISIBLE);
            webView.loadUrl(APP_URL);
        });

        box.addView(title);
        box.addView(desc);
        box.addView(retry);
        return box;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private void injectBlobDownloadHook() {
        String js = "(function(){"
                + "if(window.__androidBlobHooked)return;"
                + "window.__androidBlobHooked=true;"
                + "const reg=window.__blobMap=new Map();"
                + "const origCreate=URL.createObjectURL.bind(URL);"
                + "URL.createObjectURL=function(obj){const u=origCreate(obj);if(obj instanceof Blob){reg.set(u,obj);}return u;};"
                + "function sendDataUrlChunked(dataUrl,outName,mime){"
                + "  const comma=dataUrl.indexOf(',');"
                + "  const b64=comma>=0?dataUrl.slice(comma+1):dataUrl;"
                + "  if(b64.length>180000&&window.AndroidBlobSaver.beginChunkedFile){"
                + "    const id='tx_'+Date.now();"
                + "    window.AndroidBlobSaver.beginChunkedFile(id,outName,mime);"
                + "    for(let i=0;i<b64.length;i+=180000){"
                + "      window.AndroidBlobSaver.appendFileChunk(id,b64.slice(i,i+180000));"
                + "    }"
                + "    window.AndroidBlobSaver.finishChunkedFile(id);"
                + "  }else{"
                + "    window.AndroidBlobSaver.saveBase64File(dataUrl,outName,mime);"
                + "  }"
                + "}"
                + "function saveUrl(href,fname){"
                + "  if(!window.AndroidBlobSaver)return false;"
                + "  if(href&&href.startsWith('data:')){"
                + "    sendDataUrlChunked(href,fname||'darkshanu-ai.bin','application/octet-stream');"
                + "    return true;"
                + "  }"
                + "  if(href&&href.startsWith('blob:')){"
                + "    const outName=fname||('darkshanu-ai-'+Date.now()+'.webm');"
                + "    const cached=reg.get(href);"
                + "    const p=cached?Promise.resolve(cached):fetch(href).then(r=>r.blob());"
                + "    p.then(b=>{"
                + "      const rd=new FileReader();"
                + "      rd.onloadend=function(){"
                + "        sendDataUrlChunked(String(rd.result),outName,b.type||'application/octet-stream');"
                + "      };"
                + "      rd.readAsDataURL(b);"
                + "    }).catch(()=>{});"
                + "    return true;"
                + "  }"
                + "  return false;"
                + "}"
                + "const origClick=HTMLAnchorElement.prototype.click;"
                + "HTMLAnchorElement.prototype.click=function(){"
                + "  if(saveUrl(this.href,this.download))return;"
                + "  return origClick.apply(this,arguments);"
                + "};"
                + "document.addEventListener('click',function(ev){"
                + "  const a=ev.target&&ev.target.closest?ev.target.closest('a[download]'):null;"
                + "  if(a&&saveUrl(a.href,a.download)){ev.preventDefault();}"
                + "},true);"
                + "})();";
        webView.evaluateJavascript(js, null);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQ) {
            if (filePathCallback != null) {
                Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private static class PendingTransfer {
        final String filename;
        final String mimeType;
        final StringBuilder base64 = new StringBuilder();

        PendingTransfer(String filename, String mimeType) {
            this.filename = filename;
            this.mimeType = mimeType;
        }
    }

    public class AndroidBlobSaver {
        private final Map<String, PendingTransfer> transfers = new HashMap<>();

        @JavascriptInterface
        public synchronized void beginChunkedFile(String id, String filename, String mimeType) {
            transfers.put(id, new PendingTransfer(filename, mimeType));
        }

        @JavascriptInterface
        public synchronized void appendFileChunk(String id, String chunk) {
            PendingTransfer t = transfers.get(id);
            if (t != null && chunk != null) {
                t.base64.append(chunk);
            }
        }

        @JavascriptInterface
        public synchronized void finishChunkedFile(String id) {
            PendingTransfer t = transfers.remove(id);
            if (t == null) return;
            try {
                byte[] bytes = Base64.decode(t.base64.toString(), Base64.DEFAULT);
                writeBytesToDownloads(bytes, t.filename, t.mimeType);
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(
                        MainActivity.this,
                        "Save failed: " + e.getMessage(),
                        Toast.LENGTH_LONG
                ).show());
            }
        }

        @JavascriptInterface
        public void saveBase64File(String dataUrl, String filename, String mimeType) {
            try {
                int commaIdx = dataUrl.indexOf(',');
                String pureBase64 = commaIdx >= 0 ? dataUrl.substring(commaIdx + 1) : dataUrl;
                byte[] bytes = Base64.decode(pureBase64, Base64.DEFAULT);
                writeBytesToDownloads(bytes, filename, mimeType);
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(
                        MainActivity.this,
                        "Save failed: " + e.getMessage(),
                        Toast.LENGTH_LONG
                ).show());
            }
        }

        private void writeBytesToDownloads(byte[] bytes, String filename, String mimeType) throws Exception {
            String safeName = filename.replaceAll("[^a-zA-Z0-9._-]", "_");

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                ContentResolver resolver = getContentResolver();
                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri != null) {
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        if (out != null) out.write(bytes);
                    }
                }
            } else {
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!dir.exists()) dir.mkdirs();
                File outFile = new File(dir, safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(bytes);
                }
            }

            runOnUiThread(() -> Toast.makeText(
                    MainActivity.this,
                    "Saved to Downloads/" + safeName,
                    Toast.LENGTH_LONG
            ).show());
        }
    }
}
