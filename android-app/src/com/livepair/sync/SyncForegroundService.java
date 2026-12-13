package com.livepair.sync;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.provider.MediaStore;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.List;

/**
 * Foreground Data-Sync Service keeping high-speed Wi-Fi & CPU awake on vivo OriginOS / MIUI / ColorOS
 * while streaming thousands of lossless original photos & multi-GB 4K videos to Windows PC!
 */
public class SyncForegroundService extends Service {

    public static final String ACTION_START = "com.livepair.sync.START";
    public static final String ACTION_CANCEL = "com.livepair.sync.CANCEL";
    private static final String CHANNEL_ID = "livepair_sync_channel";
    private static final int NOTIF_ID = 4570;

    private Thread workerThread;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_CANCEL.equals(intent.getAction())) {
            SyncState.get().cancelRequested = true;
            return START_NOT_STICKY;
        }

        ensureChannel();
        Notification initNotif = buildProgressNotification("正在准备无损原画同步...", 0, true);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, initNotif, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(NOTIF_ID, initNotif);
        }

        if (workerThread == null || !workerThread.isAlive()) {
            workerThread = new Thread(new Runnable() {
                @Override
                public void run() {
                    runUploadLoop();
                }
            }, "LivePairUploadWorker");
            workerThread.start();
        }
        return START_NOT_STICKY;
    }

    private void runUploadLoop() {
        SyncState st = SyncState.get();
        List<MediaItem> queue = new ArrayList<>(st.pendingUploadQueue);
        String baseUrl = LanClient.normalizeBaseUrl(st.serverBaseUrl);

        long totalBytes = 0L;
        for (MediaItem it : queue) totalBytes += it.size;

        st.running = true;
        st.cancelRequested = false;
        st.status = "uploading";
        st.percent = 0.0;
        st.doneFiles = 0;
        st.totalFiles = queue.size();
        st.doneBytes = 0L;
        st.totalBytes = totalBytes;
        st.speedMBps = 0.0;
        st.remainSec = 0;
        st.archivedCount = 0;
        st.errorMessage = "";
        st.notifyUi();

        PowerManager.WakeLock wakeLock = null;
        WifiManager.WifiLock wifiLock = null;
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "LivePair::SyncWakeLock");
                wakeLock.acquire(4 * 3600 * 1000L);
            }
            WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wm != null) {
                wifiLock = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "LivePair::SyncWifiLock");
                wifiLock.acquire();
            }
        } catch (Exception ignored) {
        }

        String batchId = "apk_" + Long.toString(System.currentTimeMillis(), 36);
        int uncommittedCount = 0;
        long finishedBytes = 0L;
        long t0 = System.currentTimeMillis();
        long lastUiTick = 0L;
        byte[] buffer = new byte[65536];

        try {
            for (int i = 0; i < queue.size(); i++) {
                if (st.cancelRequested) break;
                MediaItem item = queue.get(i);
                st.currentFile = "[" + item.album + "] " + item.name;
                st.notifyUi();

                Uri openUri = item.contentUri;
                if (Build.VERSION.SDK_INT >= 29) {
                    try {
                        openUri = MediaStore.setRequireOriginal(item.contentUri);
                    } catch (SecurityException ignored) {
                        openUri = item.contentUri;
                    }
                }

                String upUrl = baseUrl + "/api/mobile/upload?batch=" + URLEncoder.encode(batchId, "UTF-8")
                        + "&name=" + URLEncoder.encode(item.name, "UTF-8")
                        + "&album=" + URLEncoder.encode(item.album, "UTF-8")
                        + "&mtime=" + item.mtimeMs;

                HttpURLConnection conn = (HttpURLConnection) new URL(upUrl).openConnection();
                conn.setConnectTimeout(10000);
                conn.setReadTimeout(120000);
                conn.setRequestMethod("POST");
                conn.setDoOutput(true);
                if (item.size > 0) {
                    conn.setFixedLengthStreamingMode(item.size);
                } else {
                    conn.setChunkedStreamingMode(65536);
                }

                long fileSent = 0L;
                try (InputStream is = getContentResolver().openInputStream(openUri);
                     OutputStream os = conn.getOutputStream()) {
                    if (is == null) throw new Exception("无法读取文件: " + item.name);
                    int n;
                    while ((n = is.read(buffer)) > 0) {
                        if (st.cancelRequested) {
                            conn.disconnect();
                            break;
                        }
                        os.write(buffer, 0, n);
                        fileSent += n;

                        long now = System.currentTimeMillis();
                        if (now - lastUiTick >= 120) {
                            lastUiTick = now;
                            long curTotal = finishedBytes + fileSent;
                            st.doneBytes = curTotal;
                            st.percent = totalBytes > 0 ? Math.min(99.5, (curTotal * 100.0) / totalBytes) : 0.0;
                            double elapsedSec = (now - t0) / 1000.0;
                            if (elapsedSec > 0.3) {
                                double bps = curTotal / elapsedSec;
                                st.speedMBps = (bps / 1048576.0);
                                st.remainSec = bps > 0 ? (int) Math.max(0, Math.ceil((totalBytes - curTotal) / bps)) : 0;
                            }
                            st.notifyUi();
                            updateNotification(
                                    String.format("%.1f%% (%d/%d) · %.1f MB/s", st.percent, i + 1, queue.size(), st.speedMBps),
                                    (int) Math.round(st.percent * 10)
                            );
                        }
                    }
                    os.flush();
                }

                if (st.cancelRequested) {
                    conn.disconnect();
                    break;
                }

                int code = conn.getResponseCode();
                conn.disconnect();
                if (code < 200 || code >= 300) {
                    throw new Exception("上传返回 HTTP " + code);
                }

                finishedBytes += (item.size > 0 ? item.size : fileSent);
                st.doneBytes = finishedBytes;
                st.doneFiles = i + 1;
                item.existsOnPc = true;
                item.selected = false;
                uncommittedCount++;

                // Auto-commit every 80 files so large 5,000+ backups checkpoint continuously!
                if (uncommittedCount >= 80) {
                    commitBatchOnServer(baseUrl, batchId, st);
                    batchId = "apk_" + Long.toString(System.currentTimeMillis(), 36);
                    uncommittedCount = 0;
                }
            }

            if (uncommittedCount > 0) {
                st.status = "archiving";
                st.notifyUi();
                commitBatchOnServer(baseUrl, batchId, st);
            }

            if (st.cancelRequested) {
                st.status = "cancelled";
            } else {
                st.percent = 100.0;
                st.status = "done";
            }
        } catch (Exception e) {
            if (uncommittedCount > 0) {
                try { commitBatchOnServer(baseUrl, batchId, st); } catch (Exception ignored) {}
            }
            st.status = "error";
            st.errorMessage = e.getMessage() != null ? e.getMessage() : e.toString();
        } finally {
            st.running = false;
            st.notifyUi();
            try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
            try { if (wifiLock != null && wifiLock.isHeld()) wifiLock.release(); } catch (Exception ignored) {}
            stopForeground(true);
            stopSelf();
        }
    }

    private void commitBatchOnServer(String baseUrl, String batchId, SyncState st) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(baseUrl + "/api/mobile/commit?batch=" + URLEncoder.encode(batchId, "UTF-8")).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(180000);
        conn.setRequestMethod("POST");
        try {
            if (conn.getResponseCode() == 200) {
                JSONObject res = new JSONObject(LanClient.readStream(conn.getInputStream()));
                st.archivedCount += res.optInt("archivedCount", 0);
                st.totalVaultItems = res.optInt("totalVaultItems", st.totalVaultItems);
            }
        } finally {
            conn.disconnect();
        }
    }

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
                NotificationChannel ch = new NotificationChannel(
                        CHANNEL_ID,
                        "LivePair 原画无损同步",
                        NotificationManager.IMPORTANCE_LOW
                );
                ch.setDescription("保持局域网高速原画相册备份不被系统后台冻结");
                nm.createNotificationChannel(ch);
            }
        }
    }

    private void updateNotification(String text, int permille) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify(NOTIF_ID, buildProgressNotification(text, permille, false));
        }
    }

    private Notification buildProgressNotification(String contentText, int permille, boolean indeterminate) {
        Intent openIntent = new Intent(this, MainActivity.class);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentPi = PendingIntent.getActivity(this, 0, openIntent, piFlags);

        Intent cancelIntent = new Intent(this, SyncForegroundService.class);
        cancelIntent.setAction(ACTION_CANCEL);
        PendingIntent cancelPi = PendingIntent.getService(this, 1, cancelIntent, piFlags);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);

        b.setSmallIcon(android.R.drawable.stat_sys_upload)
                .setContentTitle("LivePair 原画无损同步中")
                .setContentText(contentText)
                .setContentIntent(contentPi)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setProgress(1000, Math.max(0, Math.min(1000, permille)), indeterminate)
                .addAction(android.R.drawable.ic_menu_close_clear_cancel, "暂停/取消", cancelPi);

        return b.build();
    }
}
