package com.backgroundupload;

import androidx.annotation.Nullable;

import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Iterator;

public final class RNJson {

    private RNJson() {}

    /* ---------- React Native -> org.json ---------- */

    public static JSONObject fromReadableMap(@Nullable ReadableMap map) throws JSONException {
        JSONObject out = new JSONObject();
        if (map == null) return out;

        ReadableMapKeySetIterator iter = map.keySetIterator();
        while (iter.hasNextKey()) {
            String key = iter.nextKey();
            switch (map.getType(key)) {
                case Null:
                    out.put(key, JSONObject.NULL);
                    break;
                case Boolean:
                    out.put(key, map.getBoolean(key));
                    break;
                case Number:
                    // React Native מספר יכול להיות double; נשמור כפי שהוא
                    out.put(key, map.getDouble(key));
                    break;
                case String:
                    out.put(key, map.getString(key));
                    break;
                case Map:
                    out.put(key, fromReadableMap(map.getMap(key)));
                    break;
                case Array:
                    out.put(key, fromReadableArray(map.getArray(key)));
                    break;
            }
        }
        return out;
    }

    public static JSONArray fromReadableArray(@Nullable ReadableArray arr) throws JSONException {
        JSONArray out = new JSONArray();
        if (arr == null) return out;

        for (int i = 0; i < arr.size(); i++) {
            switch (arr.getType(i)) {
                case Null:
                    out.put(JSONObject.NULL);
                    break;
                case Boolean:
                    out.put(arr.getBoolean(i));
                    break;
                case Number:
                    out.put(arr.getDouble(i));
                    break;
                case String:
                    out.put(arr.getString(i));
                    break;
                case Map:
                    out.put(fromReadableMap(arr.getMap(i)));
                    break;
                case Array:
                    out.put(fromReadableArray(arr.getArray(i)));
                    break;
            }
        }
        return out;
    }

    /* ---------- org.json -> React Native ---------- */

    public static WritableMap toWritableMap(@Nullable JSONObject obj) throws JSONException {
        WritableMap map = Arguments.createMap();
        if (obj == null) return map;

        Iterator<String> keys = obj.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            Object val = obj.get(key);
            if (val == JSONObject.NULL) {
                map.putNull(key);
            } else if (val instanceof Boolean) {
                map.putBoolean(key, (Boolean) val);
            } else if (val instanceof Integer) {
                map.putInt(key, (Integer) val);
            } else if (val instanceof Long) {
                map.putDouble(key, ((Long) val).doubleValue());
            } else if (val instanceof Double) {
                map.putDouble(key, (Double) val);
            } else if (val instanceof String) {
                map.putString(key, (String) val);
            } else if (val instanceof JSONObject) {
                map.putMap(key, toWritableMap((JSONObject) val));
            } else if (val instanceof JSONArray) {
                map.putArray(key, toWritableArray((JSONArray) val));
            } else {
                map.putString(key, String.valueOf(val));
            }
        }
        return map;
    }

    public static WritableArray toWritableArray(@Nullable JSONArray arr) throws JSONException {
        WritableArray out = Arguments.createArray();
        if (arr == null) return out;

        for (int i = 0; i < arr.length(); i++) {
            Object val = arr.get(i);
            if (val == JSONObject.NULL) {
                out.pushNull();
            } else if (val instanceof Boolean) {
                out.pushBoolean((Boolean) val);
            } else if (val instanceof Integer) {
                out.pushInt((Integer) val);
            } else if (val instanceof Long) {
                out.pushDouble(((Long) val).doubleValue());
            } else if (val instanceof Double) {
                out.pushDouble((Double) val);
            } else if (val instanceof String) {
                out.pushString((String) val);
            } else if (val instanceof JSONObject) {
                out.pushMap(toWritableMap((JSONObject) val));
            } else if (val instanceof JSONArray) {
                out.pushArray(toWritableArray((JSONArray) val));
            } else {
                out.pushString(String.valueOf(val));
            }
        }
        return out;
    }
}
