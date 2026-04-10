package com.backgroundupload;

import android.app.*;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import android.util.Log;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class BackgroundUploadService extends Service {

    public static final String TAG = "BGUploadSvc";

    // Actions
    public static final String ACTION_START = "START_UPLOAD";
    public static final String ACTION_CANCEL = "CANCEL_UPLOAD";
    public static final String ACTION_STOP_ALL = "STOP_ALL";

    public static final String ACTION_PROGRESS = "com.backgroundupload.PROGRESS";
    public static final String ACTION_ERROR = "com.backgroundupload.ERROR";
    public static final String ACTION_COMPLETED = "com.backgroundupload.COMPLETED";
    public static final String ACTION_CANCELLED = "com.backgroundupload.CANCELLED";

    // Extras
    public static final String EXTRA_OPTIONS_JSON = "options_json";
    public static final String EXTRA_UPLOAD_ID = "upload_id";

    // Notification
    private static final int NOTIF_ID = 91101;
    private static final String NOTIF_CHANNEL = "bg_uploads";

    private final OkHttpClient http = new OkHttpClient.Builder().build();
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private final ConcurrentHashMap<String, Boolean> active = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, okhttp3.Call> calls = new ConcurrentHashMap<>();

    public static void start(Context ctx, String optionsJson, String uploadId) {
        Intent i = new Intent(ctx, BackgroundUploadService.class)
                .setAction(ACTION_START)
                .putExtra(EXTRA_OPTIONS_JSON, optionsJson)
                .putExtra(EXTRA_UPLOAD_ID, uploadId);
        if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i);
        else ctx.startService(i);
    }

    public static void cancel(Context ctx, String uploadId) {
        Intent i = new Intent(ctx, BackgroundUploadService.class);
        i.setAction(ACTION_CANCEL);
        i.putExtra(EXTRA_UPLOAD_ID, uploadId);
        if (Build.VERSION.SDK_INT >= 26) {
            ctx.startForegroundService(i);
        } else {
            ctx.startService(i);
        }
    }

    public static void stopAll(Context ctx) {
        Intent i = new Intent(ctx, BackgroundUploadService.class);
        i.setAction(ACTION_STOP_ALL);
        if (Build.VERSION.SDK_INT >= 26) {
            ctx.startForegroundService(i);
        } else {
            ctx.startService(i);
        }
    }
    /* ================================================= */

    @Override
    public void onCreate() {
        super.onCreate();
        Log.d(TAG, "onCreate");
        ensureNotifChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Log.d(TAG, "onStartCommand intent=" + intent + " flags=" + flags + " startId=" + startId);
        if (intent == null || intent.getAction() == null) return START_NOT_STICKY;

        String action = intent.getAction();
        Log.d(TAG, "onStartCommand action=" + action);

        startAsForeground();

        switch (action) {
            case ACTION_START: {
                String json = intent.getStringExtra(EXTRA_OPTIONS_JSON);
                String providedId = intent.getStringExtra(EXTRA_UPLOAD_ID);
                handleUploadRequest(json, providedId);
                break;
            }
            case ACTION_CANCEL: {
                String uploadId = intent.getStringExtra(EXTRA_UPLOAD_ID);
                if (uploadId != null) {
                    okhttp3.Call c = calls.remove(uploadId);
                    if (c != null) c.cancel();
                    active.remove(uploadId);
                    // נשלח אירוע ביטול. אם JSON נכשל – נשלח בלי JSON.
                    try {
                        JSONObject payload = new JSONObject();
                        payload.put("uploadId", uploadId);
                        broadcast(ACTION_CANCELLED, payload);
                    } catch (JSONException e) {
                        Log.e(TAG, "build cancel payload failed", e);
                        Intent i2 = new Intent(ACTION_CANCELLED);
                        i2.putExtra("uploadId", uploadId);
                        getApplicationContext().sendBroadcast(i2);
                    }
                    stopSelfIfNoActiveUploads();
                }
                break;
            }
            case ACTION_STOP_ALL: {
                for (okhttp3.Call c : calls.values()) {
                    try {
                        c.cancel();
                    } catch (Throwable ignore) {
                    }
                }
                calls.clear();
                active.clear();
                stopSelfIfNoActiveUploads();
                break;
            }
        }

        return START_NOT_STICKY;
    }

    private void ensureNotifChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(
                    NOTIF_CHANNEL,
                    "Background Uploads",
                    NotificationManager.IMPORTANCE_LOW
            );
            ch.setDescription("Uploads running in background");
            ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE))
                    .createNotificationChannel(ch);
        }
    }

    private void startAsForeground() {
        Notification n = new NotificationCompat.Builder(this, NOTIF_CHANNEL)
                .setSmallIcon(android.R.drawable.stat_sys_upload)
                .setContentTitle("Uploading...")
                .setContentText("Background uploads in progress")
                .setOngoing(true)
                .build();
        startForeground(NOTIF_ID, n);
        Log.d(TAG, "startAsForegroundService");
    }

    private void handleUploadRequest(String optionsJson, @Nullable String providedUploadId) {
        try {
            String uploadId = providedUploadId != null ? providedUploadId : String.valueOf(System.currentTimeMillis());
            Log.d(TAG, "handleUploadRequest: optionsJson? " + (optionsJson != null) + ", uploadId=" + uploadId);
            JSONObject opts = optionsJson != null && optionsJson.length() > 0 ? new JSONObject(optionsJson) : new JSONObject();
            pool.execute(() -> performUpload(uploadId, opts));
        } catch (JSONException e) {
            Log.e(TAG, "bad options json", e);
        }
    }

    private void performUpload(String uploadId, JSONObject opts) {
        try {
            Log.d(TAG, "performUpload: id=" + uploadId + " json=" + opts.toString());
            active.put(uploadId, true);

            String method = opts.optString("method", "PUT");
            String type = opts.optString("type", "raw");
            String url = opts.getString("url");
            String path = normalizePath(opts.getString("path"));

            Log.d(TAG, "opts: method=" + method + " type=" + type + " url=" + url + " path=" + path);

            String contentType = "application/octet-stream";
            JSONObject headers = opts.optJSONObject("headers");
            if (headers != null && headers.has("Content-Type")) {
                contentType = headers.optString("Content-Type", contentType);
            }

            File file = new File(path);
            if (!file.exists()) {
                throw new IOException("File not found: " + path);
            }

            MediaType mt = MediaType.parse(contentType);
            RequestBody body = new ProgressRequestBody(file, mt, (written, total) -> {
                int progress = (int) Math.round((written * 100.0) / Math.max(total, 1));
                broadcastProgress(uploadId, progress);
            });

            Request.Builder rb = new Request.Builder()
                    .url(url)
                    .method(method, body);

            if (headers != null) {
                for (java.util.Iterator<String> it = headers.keys(); it.hasNext(); ) {
                    String k = it.next();
                    String v = headers.optString(k, "");
                    rb.addHeader(k, v);
                    Log.d(TAG, "header " + k + "=" + v);
                }
            }

            Request req = rb.build();
            Log.d(TAG, "request built: " + method + " " + url);

            broadcastProgress(uploadId, 0);

            okhttp3.Call call = http.newCall(req);
            calls.put(uploadId, call);
            Response resp = call.execute();

            int code = resp.code();
            String bodyStr = resp.body() != null ? resp.body().string() : "";
            String msg = resp.message();
            resp.close();

            Log.d(TAG, "response: code=" + code + " message=" + msg);

            if (code >= 200 && code < 300) {
                JSONObject done = new JSONObject();
                done.put("uploadId", uploadId);
                done.put("responseCode", code);
                done.put("responseBody", bodyStr);
                broadcast(ACTION_COMPLETED, done);
            } else {
                String errMsg = "HTTP " + code + ": " + msg;
                Log.e(TAG, errMsg);
                JSONObject err = new JSONObject();
                err.put("uploadId", uploadId);
                err.put("error", errMsg);
                err.put("responseCode", code);
                err.put("responseBody", bodyStr);
                broadcast(ACTION_ERROR, err);
            }
        } catch (Throwable t) {
            Log.e(TAG, "fail: id=" + uploadId + " err=" + t);
            try {
                JSONObject err = new JSONObject();
                err.put("uploadId", uploadId);
                err.put("error", String.valueOf(t.getMessage()));
                broadcast(ACTION_ERROR, err);
            } catch (JSONException ignore) {
            }
        } finally {
            calls.remove(uploadId);
            active.remove(uploadId);
            stopSelfIfNoActiveUploads();
        }
    }

    private void broadcastProgress(String uploadId, int progress) {
        try {
            JSONObject map = new JSONObject();
            map.put("uploadId", uploadId);
            map.put("progress", progress);
            broadcast(ACTION_PROGRESS, map);
            Log.d(TAG, "broadcastProgress id=" + uploadId + " progress=" + progress);
        } catch (JSONException ignore) {
        }
    }

    private void broadcast(String action, JSONObject payload) {
        Intent i = new Intent(action);
        i.setPackage(getApplicationContext().getPackageName());
        i.addFlags(Intent.FLAG_RECEIVER_FOREGROUND);

        if (payload != null) {
            if (payload.has("uploadId"))
                i.putExtra("uploadId", payload.optString("uploadId", null));
            if (payload.has("progress")) i.putExtra("progress", payload.optInt("progress", 0));
            if (payload.has("error")) i.putExtra("error", payload.optString("error", null));
            if (payload.has("responseCode"))
                i.putExtra("responseCode", payload.optInt("responseCode", 0));
            if (payload.has("responseBody"))
                i.putExtra("responseBody", payload.optString("responseBody", ""));
        }

        getApplicationContext().sendBroadcast(i);
    }


    private void stopSelfIfNoActiveUploads() {
        int size = active.size();
        Log.d(TAG, "stopSelfIfNoActiveUploads: active=" + size);
        if (size == 0) {
            stopForeground(true);
            stopSelf();
        }
    }

    private static String normalizePath(String raw) {
        if (raw == null) return "";
        if (raw.startsWith("file://")) return raw.substring(7);
        return raw;
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        try {
            pool.shutdownNow();
        } catch (Throwable ignore) {
        }
        Log.d(TAG, "onDestroy");
    }

    interface ProgressListener {
        void onProgress(long written, long total);
    }

    static final class ProgressRequestBody extends RequestBody {
        private final File file;
        private final MediaType mediaType;
        private final ProgressListener listener;

        ProgressRequestBody(File file, MediaType mediaType, ProgressListener listener) {
            this.file = file;
            this.mediaType = mediaType;
            this.listener = listener;
        }

        @Nullable
        @Override
        public MediaType contentType() {
            return mediaType;
        }

        @Override
        public long contentLength() {
            return file.length();
        }

        @Override
        public void writeTo(okio.BufferedSink sink) throws IOException {
            long total = contentLength();
            try (okio.Source source = okio.Okio.source(file)) {
                long read;
                long written = 0;
                while ((read = source.read(sink.buffer(), 8 * 1024)) != -1) {
                    sink.flush();
                    written += read;
                    if (listener != null) listener.onProgress(written, total);
                }
            }
        }
    }
}
