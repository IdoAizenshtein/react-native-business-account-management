package com.backgroundupload;

import android.webkit.MimeTypeMap;

import org.json.JSONObject;

import java.io.File;
import java.net.URLConnection;

public final class FileInfoUtil {

    private FileInfoUtil() {}

    public static JSONObject getFileInfo(String path) throws Exception {
        JSONObject out = new JSONObject();
        File f = new File(path);
        out.put("exists", f.exists());
        out.put("path", f.getAbsolutePath());
        out.put("name", f.getName());
        out.put("size", f.exists() ? f.length() : 0);

        String mime = guessMime(f.getName());
        out.put("mime", mime != null ? mime : "application/octet-stream");

        return out;
    }

    private static String guessMime(String filename) {
        // 1) נסה לפי סיומת
        String ext = null;
        int i = filename.lastIndexOf('.');
        if (i >= 0 && i < filename.length() - 1) {
            ext = filename.substring(i + 1).toLowerCase();
        }
        if (ext != null) {
            String fromMap = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
            if (fromMap != null) return fromMap;
        }

        // 2) נסה השערה כללית
        String guessed = URLConnection.guessContentTypeFromName(filename);
        if (guessed != null) return guessed;

        return null;
    }
}
