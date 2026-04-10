package com.photopicker

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.MainThread
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.UiThreadUtil.runOnUiThread
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import androidx.lifecycle.Lifecycle

class PhotoPickerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var pendingPromise: Promise? = null

    override fun getName() = "PhotoPickerModule"

    private val allowedMimeTypes = setOf(
        "image/jpeg", "image/jpg", "image/png", "image/heif", "image/heic"
    )

    private fun isAllowedByExtension(uri: Uri): Boolean {
        val path = uri.toString().lowercase()
        return path.endsWith(".jpg") || path.endsWith(".jpeg") ||
                path.endsWith(".png") || path.endsWith(".heif") || path.endsWith(".heic")
    }

    private fun isAllowedImageUri(activity: ComponentActivity, uri: Uri): Boolean {
        val type = activity.contentResolver.getType(uri)?.lowercase()
        return when {
            type != null && type in allowedMimeTypes -> true
            type == "image/heif" || type == "image/heic" -> true
            else -> isAllowedByExtension(uri)
        }
    }

    private fun getActivityOrReject(promise: Promise): ComponentActivity? {
        val base = reactContext.currentActivity ?: run {
            pendingPromise = null
            promise.reject("NO_ACTIVITY", "No current activity")
            return null
        }
        val act = base as? ComponentActivity ?: run {
            pendingPromise = null
            promise.reject("NOT_COMPONENT_ACTIVITY", "Activity must be ComponentActivity")
            return null
        }
        if (act.isFinishing || act.isDestroyed) {
            pendingPromise = null
            promise.reject("ACTIVITY_GONE", "Activity is finishing or destroyed")
            return null
        }
        if (!act.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
            pendingPromise = null
            promise.reject("NOT_RESUMED", "Activity must be RESUMED to launch picker")
            return null
        }
        return act
    }

    private fun isBuggyPickerBrand(): Boolean {
        val m = (Build.MANUFACTURER ?: "").lowercase()
        val b = (Build.BRAND ?: "").lowercase()
        // OEM-ים עם תקלות ידועות ב־Photo Picker
        return listOf("xiaomi","redmi","poco","oppo","realme","vivo","honor","huawei")
            .any { m.contains(it) || b.contains(it) }
    }

    @MainThread
    private fun finishWithUris(activity: ComponentActivity, uris: List<Uri>?, maxCount: Int) {
        val p = pendingPromise
        pendingPromise = null

        if (uris == null) {
            p?.reject("CANCELLED", "No result")
            return
        }

        val filtered = uris.filter { isAllowedImageUri(activity, it) }
        val cap = if (maxCount > 0) maxCount else 100
        val limited = if (filtered.size > cap) filtered.take(cap) else filtered

        val arr = Arguments.createArray()
        limited.forEach { arr.pushString(it.toString()) }

        if (limited.isEmpty()) {
            p?.reject("NO_ALLOWED_TYPES", "No items matched allowed image types")
        } else {
            p?.resolve(arr)
        }
    }

    // ===== Primary API (Android 13+) =====
    @ReactMethod
    fun pickMultiple(maxCount: Int, promise: Promise) {
        if (pendingPromise != null) {
            promise.reject("IN_PROGRESS", "Another pick is in progress")
            return
        }
        if (Build.VERSION.SDK_INT < 33) {
            promise.reject("API_TOO_LOW", "Photo Picker requires API 33+")
            return
        }

        val act = getActivityOrReject(promise) ?: return
        pendingPromise = promise

        runOnUiThread {
            if (act.isFinishing || act.isDestroyed ||
                !act.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
                val p = pendingPromise; pendingPromise = null
                p?.reject("ACTIVITY_GONE", "Activity not ready for launch")
                return@runOnUiThread
            }
            val cap = if (maxCount > 0) maxCount else 100
            val forceBypassPhotoPicker = isBuggyPickerBrand()
            if (forceBypassPhotoPicker) {
                try {
                    launchOpenMultipleDocuments(act, maxCount)
                    return@runOnUiThread   //  ←←← במקום return
                } catch (_: Throwable) { /* ננסה הלאה */ }
            }
            try {
                if (!forceBypassPhotoPicker &&
                    ActivityResultContracts.PickVisualMedia.isPhotoPickerAvailable(act)
                ) {
                    val key = "pp-${System.currentTimeMillis()}"
                    val contract = ActivityResultContracts.PickMultipleVisualMedia(cap)

                    var launcher: ActivityResultLauncher<PickVisualMediaRequest>? = null
                    launcher = act.activityResultRegistry.register(key, contract) { uris ->
                        finishWithUris(act, uris, maxCount)
                        act.window?.decorView?.post { try { launcher?.unregister() } catch (_: Exception) {} }
                    }

                    // דחייה קצרה מפחיתה race עם onPause/onResume של ה-Activity
                    act.window?.decorView?.postDelayed({
                        if (act.isFinishing || act.isDestroyed ||
                            !act.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
                            val p = pendingPromise; pendingPromise = null
                            p?.reject("ACTIVITY_GONE", "Activity not ready for launch (delayed)")
                            return@postDelayed
                        }
                        try {
                            val req = PickVisualMediaRequest(
                                ActivityResultContracts.PickVisualMedia.ImageOnly
                            )
                            launcher?.launch(req)
                        } catch (t: Throwable) {
                            // נפילה → פולבק
                            try { launcher?.unregister() } catch (_: Exception) {}
                            launchGetMultipleContents(act, maxCount)
                        }
                    }, 30L)
                    return@runOnUiThread
                }
            } catch (_: Throwable) {
                // נמשיך לפולבקים
            }

            // Fallback 1
            try {
                launchGetMultipleContents(act, maxCount)
            } catch (_: Throwable) {
                // Fallback 2
                try {
                    launchOpenMultipleDocuments(act, maxCount)
                } catch (t: Throwable) {
                    val p = pendingPromise
                    pendingPromise = null
                    p?.reject("LAUNCH_FAILED", "${t::class.java.simpleName}: ${t.message}")
                }
            }
        }

    }

    // ===== Legacy API (<33) או אם רוצים לכפות SAF מה-JS =====
    @ReactMethod
    fun pickMultipleLegacy(maxCount: Int, promise: Promise) {
        if (pendingPromise != null) {
            promise.reject("IN_PROGRESS", "Another pick is in progress")
            return
        }
        val act = getActivityOrReject(promise) ?: return
        pendingPromise = promise

        runOnUiThread {
            if (act.isFinishing || act.isDestroyed ||
                !act.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
                val p = pendingPromise; pendingPromise = null
                p?.reject("ACTIVITY_GONE", "Activity not ready for legacy picker")
                return@runOnUiThread
            }
            try {
                launchGetMultipleContents(act, maxCount)
            } catch (_: Throwable) {
                try {
                    launchOpenMultipleDocuments(act, maxCount)
                } catch (t: Throwable) {
                    val p = pendingPromise
                    pendingPromise = null
                    p?.reject("LAUNCH_FAILED", "${t::class.java.simpleName}: ${t.message}")
                }
            }
        }
    }

    // ===== Fallback 1: GetMultipleContents (Temporary access) =====
    @MainThread
    private fun launchGetMultipleContents(act: ComponentActivity, maxCount: Int) {
        if (act.isFinishing || act.isDestroyed ||
            !act.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
            val p = pendingPromise; pendingPromise = null
            p?.reject("ACTIVITY_GONE", "Activity gone/not resumed before GetMultipleContents")
            return
        }
        val key = "pp-getc-${System.currentTimeMillis()}"
        val contract = ActivityResultContracts.GetMultipleContents()

        var launcher: ActivityResultLauncher<String>? = null
        launcher = act.activityResultRegistry.register(key, contract) { uris ->
            try { launcher?.unregister() } catch (_: Exception) {}
            finishWithUris(act, uris, maxCount)
        }
        launcher.launch("image/*")
    }

    // ===== Fallback 2: SAF OpenMultipleDocuments (Persistable permission) =====
    @MainThread
    private fun launchOpenMultipleDocuments(act: ComponentActivity, maxCount: Int) {
        if (act.isFinishing || act.isDestroyed ||
            !act.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
            val p = pendingPromise; pendingPromise = null
            p?.reject("ACTIVITY_GONE", "Activity gone/not resumed before SAF")
            return
        }
        val key = "pp-legacy-${System.currentTimeMillis()}"
        val contract = ActivityResultContracts.OpenMultipleDocuments()

        var launcher: ActivityResultLauncher<Array<String>>? = null
        launcher = act.activityResultRegistry.register(key, contract) { uris ->
            try {
                uris.forEach { uri ->
                    try {
                        val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION or
                                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION or
                                Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
                        act.contentResolver.takePersistableUriPermission(uri, flags)
                    } catch (_: Exception) {
                        // בחלק מה־OEM זה לא נתמך – מתעלמים
                    }
                }
            } finally {
                try { launcher?.unregister() } catch (_: Exception) {}
                finishWithUris(act, uris, maxCount)
            }
        }

        launcher.launch(arrayOf("image/*"))
    }

    // ---------- כלים ל־copyToCache ----------

    private fun safeClose(c: AutoCloseable?) {
        try { c?.close() } catch (_: Exception) {}
    }

    private fun guessExtensionFromMime(mime: String?): String {
        if (mime.isNullOrBlank()) return ""
        val ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(mime)
        return if (!ext.isNullOrBlank()) ".$ext" else ""
    }

    private fun getDisplayNameFromUri(uri: Uri): String? {
        return try {
            reactContext.contentResolver
                .query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
                ?.use { c -> if (c.moveToFirst()) c.getString(0) else null }
        } catch (_: Exception) { null }
    }

    private fun buildTargetFileName(uri: Uri, desiredBase: String?): String {
        var base = desiredBase?.trim()?.takeIf { it.isNotEmpty() }
        if (base.isNullOrEmpty()) {
            base = getDisplayNameFromUri(uri)?.substringBeforeLast('.')?.takeIf { it.isNotEmpty() }
        }
        if (base.isNullOrEmpty()) {
            val path = uri.toString()
            base = path.substringAfterLast('/').substringBeforeLast('.')
                .ifEmpty { "picked_${System.currentTimeMillis()}" }
        }

        var ext = guessExtensionFromMime(reactContext.contentResolver.getType(uri))
        if (ext.isEmpty()) {
            val raw = uri.toString().lowercase()
            ext = when {
                raw.endsWith(".jpeg") -> ".jpeg"
                raw.endsWith(".jpg")  -> ".jpg"
                raw.endsWith(".png")  -> ".png"
                raw.endsWith(".heif") -> ".heif"
                raw.endsWith(".heic") -> ".heic"
                else -> ".jpg"
            }
        }
        return "$base$ext"
    }

    @Throws(Exception::class)
    private fun copyUriToCacheFile(uri: Uri, destFileName: String): File {
        val cacheDir = reactContext.cacheDir ?: throw IllegalStateException("No cacheDir")

        var outFile = File(cacheDir, destFileName)
        if (outFile.exists()) {
            val dot = destFileName.lastIndexOf('.')
            val stem = if (dot > 0) destFileName.substring(0, dot) else destFileName
            val ext  = if (dot > 0) destFileName.substring(dot) else ""
            var i = 1
            do {
                outFile = File(cacheDir, "${stem}_${i}${ext}")
                i++
            } while (outFile.exists())
        }

        var ins: InputStream? = null
        var fos: FileOutputStream? = null
        try {
            ins = reactContext.contentResolver.openInputStream(uri)
                ?: throw IllegalArgumentException("Unable to open input stream for $uri")
            fos = FileOutputStream(outFile)
            val buf = ByteArray(64 * 1024)
            while (true) {
                val r = ins.read(buf)
                if (r == -1) break
                fos.write(buf, 0, r)
            }
            try { fos.fd.sync() } catch (_: Throwable) { /* מתעלמים אם לא נתמך */ }
            return outFile
        } finally {
            safeClose(fos)
            safeClose(ins)
        }
    }

    // JS: PhotoPickerModule.copyToCache([content://..., ...]) -> ['file:///...','file:///...']
    @ReactMethod
    fun copyToCache(uris: ReadableArray, promise: Promise) {
        // אין צורך ב־Activity כאן; משתמשים ישירות ב־reactContext.contentResolver
        try {
            val resolver = reactContext.contentResolver
            val outArr = Arguments.createArray()

            for (i in 0 until uris.size()) {
                val raw = uris.getString(i) ?: continue
                val uri = Uri.parse(raw)

                val fileName = buildTargetFileName(uri, null)
                val dest = copyUriToCacheFile(uri, fileName)

                outArr.pushString("file://${dest.absolutePath}")
            }

            promise.resolve(outArr)
        } catch (t: Throwable) {
            promise.reject("COPY_FAILED", "${t::class.java.simpleName}: ${t.message}")
        }
    }
}