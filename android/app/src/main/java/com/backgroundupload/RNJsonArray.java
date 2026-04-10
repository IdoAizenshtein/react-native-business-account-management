package com.backgroundupload;

import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.WritableArray;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public final class RNJsonArray {

    private RNJsonArray() {}

    public static JSONArray fromReadableArray(ReadableArray arr) throws JSONException {
        return RNJson.fromReadableArray(arr);
    }

    public static WritableArray toWritableArray(JSONArray arr) throws JSONException {
        return RNJson.toWritableArray(arr);
    }
}
