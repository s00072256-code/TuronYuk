package uz.turonyuk.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

/**
 * Fonda (ilova yopiq bo'lsa ham) taxminan har 15 daqiqada yangi takliflarni tekshiradi
 * va yangisi bo'lsa telefonga bildirishnoma chiqaradi.
 */
public class OfferCheckWorker extends Worker {

    private static final String CHANNEL = "offers";
    private static final int NOTIFICATION_ID = 1001;

    public OfferCheckWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    static void schedule(Context context) {
        Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();
        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(OfferCheckWorker.class, 15, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build();
        WorkManager.getInstance(context)
                .enqueueUniquePeriodicWork("turonyuk-offer-check", ExistingPeriodicWorkPolicy.KEEP, request);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context ctx = getApplicationContext();
        SharedPreferences prefs = ctx.getSharedPreferences(MainActivity.PREFS, Context.MODE_PRIVATE);
        String cookie = prefs.getString("cookie", null);
        if (cookie == null || cookie.isEmpty()) return Result.success(); // tizimga kirilmagan

        HttpURLConnection con = null;
        try {
            URL url = new URL(BuildConfig.SITE_URL + "/api/offers/unread");
            con = (HttpURLConnection) url.openConnection();
            con.setConnectTimeout(20000);
            con.setReadTimeout(70000); // bepul serverning uyg'onishiga vaqt
            con.setRequestProperty("Cookie", cookie);
            con.setRequestProperty("Accept", "application/json");
            con.setRequestProperty("User-Agent", "TuronYukApp/" + BuildConfig.VERSION_NAME);

            int code = con.getResponseCode();
            if (code == 401) {
                prefs.edit().remove("cookie").apply();
                return Result.success();
            }
            if (code != 200) return Result.retry();

            StringBuilder sb = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(con.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = r.readLine()) != null) sb.append(line);
            }
            int unread = new JSONObject(sb.toString()).optInt("n", 0);
            int last = prefs.getInt("last_unread", 0);
            if (unread > last) showNotification(ctx, unread);
            prefs.edit().putInt("last_unread", unread).apply();
            return Result.success();
        } catch (Exception e) {
            return Result.retry();
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private static void showNotification(Context ctx, int count) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 33
                && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL,
                    ctx.getString(R.string.channel_offers), NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Yangi takliflar haqida xabarlar");
            nm.createNotificationChannel(ch);
        }

        Intent open = new Intent(ctx, MainActivity.class)
                .putExtra("path", "#/offers")
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 1, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CHANNEL)
                : new Notification.Builder(ctx);
        b.setSmallIcon(R.drawable.ic_notification)
                .setColor(0xFFF59E0B)
                .setContentTitle("Yangi taklif 📩")
                .setContentText(count == 1
                        ? "Sizga yangi taklif keldi. Ko'rish uchun bosing."
                        : "Sizga " + count + " ta yangi taklif keldi. Ko'rish uchun bosing.")
                .setAutoCancel(true)
                .setContentIntent(pi);
        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
        }
        nm.notify(NOTIFICATION_ID, b.build());
    }
}
