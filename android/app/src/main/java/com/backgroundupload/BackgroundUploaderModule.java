package com.backgroundupload;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import org.json.JSONException;
import org.json.JSONObject;

public class BackgroundUploaderModule extends ReactContextBaseJavaModule {

    private static final String TAG = "BGUploadMod";
    private int listenerCount = 0;

    public BackgroundUploaderModule(ReactApplicationContext reactContext) {
        super(reactContext);
        Log.d(TAG, "ctor");
    }

    @NonNull
    @Override
    public String getName() {
        return "BackgroundUploader";
    }

    @ReactMethod
    public void addListener(String eventName) {
        listenerCount++;
        Log.d(TAG, "addListener: event=" + eventName + " count=" + listenerCount);
        //registerReceiverSafe(getReactApplicationContext());
    }

    @ReactMethod
    public void removeListeners(Integer count) {
        if (count == null) count = 1;
        listenerCount -= count;
        if (listenerCount < 0) listenerCount = 0;
        Log.d(TAG, "removeListeners: -" + count + " => " + listenerCount);
        // if (listenerCount == 0) {
        //     unregisterReceiverSafe(getReactApplicationContext());
        // }
    }

    @ReactMethod
    public void startUploadInService(String optionsJson, Promise promise) {
        try {
            String providedId = null;
            try {
                if (optionsJson != null && optionsJson.length() > 0) {
                    JSONObject j = new JSONObject(optionsJson);
                    if (j.has("uploadId")) {
                        providedId = j.optString("uploadId", null);
                    } else if (j.has("clientUploadId")) {
                        providedId = j.optString("clientUploadId", null);
                    }
                }
            } catch (Throwable ignore) {  }

            final String uploadId = (providedId != null && providedId.length() > 0)
                    ? providedId
                    : String.valueOf(System.currentTimeMillis());

            final ReactApplicationContext ctx = getReactApplicationContext();
            final String json = optionsJson;

            promise.resolve(uploadId);

            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                try {
                    BackgroundUploadService.start(ctx, json, uploadId);
                } catch (Throwable t) {
                    Log.e(TAG, "failed to start service", t);
                    emitToJs("backgroundUpload_error", uploadId, "Failed to start service: " + t.getMessage());
                }
            }, 120);
        } catch (Throwable t) {
            promise.reject("startUploadInService_error", t);
        }
    }

    @ReactMethod
    public void startUpload(String optionsJson, Promise promise) {
        startUploadInService(optionsJson, promise);
    }

    @ReactMethod
    public void cancelUpload(String uploadId, Promise promise) {
        try {
            Context ctx = getReactApplicationContext();
            BackgroundUploadService.cancel(ctx, uploadId);
            promise.resolve(true);
        } catch (Throwable t) {
            promise.reject("cancelUpload_error", t);
        }
    }

    @ReactMethod
    public void stopAllUploads(Promise promise) {
        try {
            Context ctx = getReactApplicationContext();
            BackgroundUploadService.stopAll(ctx);
            promise.resolve(true);
        } catch (Throwable t) {
            promise.reject("stopAllUploads_error", t);
        }
    }

    @ReactMethod
    public void getFileInfo(String path, Promise promise) {
        try {
            JSONObject info = FileInfoUtil.getFileInfo(path);
            WritableMap out = Arguments.createMap();
            if (info.has("path")) out.putString("path", info.optString("path", null));
            if (info.has("name")) out.putString("name", info.optString("name", null));
            if (info.has("mime")) out.putString("mime", info.optString("mime", null));
            if (info.has("size")) out.putDouble("size", info.optDouble("size", 0));
            promise.resolve(out);
        } catch (Throwable t) {
            promise.reject("getFileInfo_error", t);
        }
    }

    private BroadcastReceiver receiver;
    private boolean receiverRegistered = false;

    private void registerReceiverSafe(Context ctx) {
        if (receiverRegistered) return;

        IntentFilter f = new IntentFilter();
        f.addAction(BackgroundUploadService.ACTION_PROGRESS);
        f.addAction(BackgroundUploadService.ACTION_ERROR);
        f.addAction(BackgroundUploadService.ACTION_COMPLETED);
        f.addAction(BackgroundUploadService.ACTION_CANCELLED);

        receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                try {
                    String action = intent.getAction();
                    if (action == null) return;

                    String eventName;
                    if (BackgroundUploadService.ACTION_PROGRESS.equals(action)) {
                        eventName = "backgroundUpload_progress";
                    } else if (BackgroundUploadService.ACTION_ERROR.equals(action)) {
                        eventName = "backgroundUpload_error";
                    } else if (BackgroundUploadService.ACTION_COMPLETED.equals(action)) {
                        eventName = "backgroundUpload_completed";
                    } else if (BackgroundUploadService.ACTION_CANCELLED.equals(action)) {
                        eventName = "backgroundUpload_cancelled";
                    } else {
                        return;
                    }

                    WritableMap map = Arguments.createMap();
                    if (intent.hasExtra("uploadId"))     map.putString("uploadId", intent.getStringExtra("uploadId"));
                    if (intent.hasExtra("progress"))     map.putDouble("progress", intent.getIntExtra("progress", 0));
                    if (intent.hasExtra("error"))        map.putString("error", intent.getStringExtra("error"));
                    if (intent.hasExtra("responseCode")) map.putInt("responseCode", intent.getIntExtra("responseCode", 0));
                    if (intent.hasExtra("responseBody")) map.putString("responseBody", intent.getStringExtra("responseBody"));

                    getReactApplicationContext()
                            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                            .emit(eventName, map);
                    Log.d(TAG, "emit " + eventName + " -> " + map.toString());
                } catch (Throwable t) {
                    Log.e(TAG, "onReceive failed", t);
                }
            }
        };

        try {
            if (Build.VERSION.SDK_INT >= 33) {
                ctx.registerReceiver(receiver, f, Context.RECEIVER_NOT_EXPORTED);
            } else {
                ctx.registerReceiver(receiver, f);
            }
            receiverRegistered = true;
        } catch (Throwable t) {
            Log.e(TAG, "registerReceiver failed", t);
        }
    }

    private void unregisterReceiverSafe(Context ctx) {
        if (!receiverRegistered || receiver == null) return;
        try {
            ctx.unregisterReceiver(receiver);
        } catch (Throwable t) {
            Log.e(TAG, "unregisterReceiver failed", t);
        } finally {
            receiverRegistered = false;
            receiver = null;
        }
    }

    private void emitToJs(String eventName, @NonNull String uploadId, @Nullable String error) {
        try {
            WritableMap map = Arguments.createMap();
            map.putString("uploadId", uploadId);
            if (error != null) map.putString("error", error);
            getReactApplicationContext()
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                    .emit(eventName, map);
            Log.d(TAG, "emitToJs event=" + eventName + " id=" + uploadId + (error != null ? " error="+error : ""));
        } catch (Throwable t) {
            Log.e(TAG, "emitToJs failed", t);
        }
    }

    @Override
    public void initialize() {
        super.initialize();
        registerReceiverSafe(getReactApplicationContext());
    }

    @Override
    public void invalidate() {
        unregisterReceiverSafe(getReactApplicationContext());
        super.invalidate();
    }
}