package uz.turonyuk.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ProgressBar;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * TuronYuk Android ilovasi.
 * Saytni to'liq ekranda ochadi va telefonning GPS, kamera hamda bildirishnomalarini ulaydi.
 */
public class MainActivity extends Activity {

    private static final int REQ_START = 1;
    private static final int REQ_CAMERA = 2;
    private static final int REQ_LOCATION = 3;
    private static final int REQ_FILE = 10;

    static final String PREFS = "turonyuk";

    private WebView web;
    private ProgressBar progress;
    private View offline;
    private String siteHost;

    // Fayl (rasm) tanlash
    private ValueCallback<Uri[]> fileCallback;
    private WebChromeClient.FileChooserParams pendingParams;
    private Uri cameraUri;
    private File cameraFile;

    // GPS ruxsati
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        setTheme(R.style.AppTheme); // splash'dan asosiy mavzuga o'tish
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        siteHost = Uri.parse(BuildConfig.SITE_URL).getHost();
        web = findViewById(R.id.web);
        progress = findViewById(R.id.progress);
        offline = findViewById(R.id.offline);
        findViewById(R.id.retry).setOnClickListener(v -> {
            offline.setVisibility(View.GONE);
            if (web.getUrl() == null) web.loadUrl(BuildConfig.SITE_URL + "/");
            else web.reload();
        });

        setupWebView();
        OfferCheckWorker.schedule(this);
        requestStartPermissions();

        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl(urlFromIntent(getIntent()));
        }
    }

    private String urlFromIntent(Intent intent) {
        String path = intent != null ? intent.getStringExtra("path") : null;
        return BuildConfig.SITE_URL + "/" + (path != null ? path : "");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null && intent.getStringExtra("path") != null) {
            web.loadUrl(urlFromIntent(intent));
        }
    }

    private void setupWebView() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // Sayt ilova ichida ochilganini shu belgidan biladi
        s.setUserAgentString(s.getUserAgentString() + " TuronYukApp/" + BuildConfig.VERSION_NAME);

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(web, false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleExternal(request.getUrl());
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                progress.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progress.setVisibility(View.GONE);
                saveSession();
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) offline.setVisibility(View.VISIBLE);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progress.setProgress(newProgress);
                if (newProgress >= 100) progress.setVisibility(View.GONE);
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (hasLocation()) {
                    callback.invoke(origin, true, false);
                } else {
                    geoOrigin = origin;
                    geoCallback = callback;
                    requestPermissions(new String[]{
                            Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOCATION);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                pendingParams = params;
                if (params.isCaptureEnabled() && !hasCamera()) {
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
                } else {
                    openChooser(params);
                }
                return true;
            }
        });
    }

    /** Sayt ichidagi sahifalar ilovada, qolganlari (telefon, email, boshqa saytlar) tashqarida ochiladi. */
    private boolean handleExternal(Uri uri) {
        String scheme = uri.getScheme();
        boolean isWeb = "http".equals(scheme) || "https".equals(scheme);
        if (isWeb && siteHost != null && siteHost.equalsIgnoreCase(uri.getHost())) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Bu havolani ochib bo'lmadi", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    /* ===================== Rasm: kamera yoki galereya ===================== */

    private void openChooser(WebChromeClient.FileChooserParams params) {
        Intent camera = hasCamera() ? createCameraIntent() : null;

        // "Kameradan rasmga olish" tugmasi — to'g'ridan-to'g'ri kamera
        if (params != null && params.isCaptureEnabled() && camera != null) {
            startForFile(camera);
            return;
        }

        Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
        pick.addCategory(Intent.CATEGORY_OPENABLE);
        pick.setType("image/*");
        if (params != null && params.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) {
            pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        }
        Intent chooser = Intent.createChooser(pick, getString(R.string.choose_image));
        if (camera != null) chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{camera});
        startForFile(chooser);
    }

    private Intent createCameraIntent() {
        try {
            File dir = new File(getCacheDir(), "camera");
            if (!dir.exists() && !dir.mkdirs()) return null;
            cameraFile = File.createTempFile("turonyuk_", ".jpg", dir);
            cameraUri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", cameraFile);
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            i.putExtra(MediaStore.EXTRA_OUTPUT, cameraUri);
            i.setClipData(ClipData.newRawUri("", cameraUri));
            i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            return i;
        } catch (IOException | IllegalArgumentException e) {
            cameraFile = null;
            cameraUri = null;
            return null;
        }
    }

    private void startForFile(Intent intent) {
        try {
            startActivityForResult(intent, REQ_FILE);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Rasm tanlash ilovasi topilmadi", Toast.LENGTH_SHORT).show();
            finishFile(null);
        }
    }

    private void finishFile(Uri[] result) {
        if (fileCallback != null) fileCallback.onReceiveValue(result);
        fileCallback = null;
        pendingParams = null;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_FILE) return;

        List<Uri> uris = new ArrayList<>();
        if (resultCode == RESULT_OK) {
            if (data != null && data.getClipData() != null) {
                ClipData cd = data.getClipData();
                for (int i = 0; i < cd.getItemCount(); i++) {
                    Uri u = cd.getItemAt(i).getUri();
                    if (u != null && !u.equals(cameraUri)) uris.add(u);
                }
            }
            if (uris.isEmpty() && data != null && data.getData() != null) {
                uris.add(data.getData());
            }
            if (uris.isEmpty() && cameraFile != null && cameraFile.length() > 0) {
                uris.add(cameraUri);
            }
        }
        cameraFile = null;
        cameraUri = null;
        finishFile(uris.isEmpty() ? null : uris.toArray(new Uri[0]));
    }

    /* ===================== Ruxsatlar ===================== */

    private boolean granted(String perm) {
        return checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasLocation() {
        return granted(Manifest.permission.ACCESS_FINE_LOCATION) || granted(Manifest.permission.ACCESS_COARSE_LOCATION);
    }

    private boolean hasCamera() {
        return granted(Manifest.permission.CAMERA);
    }

    private void requestStartPermissions() {
        if (Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_START);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_LOCATION && geoCallback != null) {
            geoCallback.invoke(geoOrigin, hasLocation(), false);
            geoCallback = null;
            if (!hasLocation()) {
                Toast.makeText(this, "Joylashuvga ruxsat berilmadi", Toast.LENGTH_SHORT).show();
            }
        } else if (requestCode == REQ_CAMERA && fileCallback != null) {
            if (!hasCamera()) {
                Toast.makeText(this, "Kameraga ruxsat berilmadi — galereyadan tanlang", Toast.LENGTH_SHORT).show();
            }
            openChooser(pendingParams); // ruxsat bo'lmasa galereya ochiladi
        }
    }

    /* ===================== Sessiya va hayot sikli ===================== */

    /** Fon tekshiruvchisi takliflarni ko'ra olishi uchun kirish cookie'sini saqlaymiz. */
    private void saveSession() {
        CookieManager cm = CookieManager.getInstance();
        cm.flush();
        String cookie = cm.getCookie(BuildConfig.SITE_URL);
        SharedPreferences.Editor e = getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit();
        if (cookie == null || !cookie.contains("ty_token=")) {
            e.remove("cookie").putInt("last_unread", 0);
        } else {
            e.putString("cookie", cookie);
        }
        e.apply();
    }

    @Override
    public void onBackPressed() {
        if (offline.getVisibility() == View.VISIBLE) {
            offline.setVisibility(View.GONE);
        }
        if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        saveSession();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.stopLoading();
            web.destroy();
        }
        super.onDestroy();
    }
}
