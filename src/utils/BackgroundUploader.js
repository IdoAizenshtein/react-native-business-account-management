import {
    NativeEventEmitter,
    NativeModules,
    PermissionsAndroid,
    Platform,
} from 'react-native';

const { BackgroundUploader } = NativeModules;

if (!BackgroundUploader) {
    console.warn(
        '[BackgroundUploader] Native module not linked. ' +
        'Make sure iOS/Android native code is compiled and app re-built.',
    );
}

const uploaderEmitter = BackgroundUploader
    ? new NativeEventEmitter(BackgroundUploader)
    : null;

const PREFIX = 'backgroundUpload_';

export const EVENTS = {
    PROGRESS: 'progress',
    ERROR: 'error',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',

    // iOS only (native will emit this). Android will not.
    DEBUG: 'debug',
};

const ev = (t) =>
    t === EVENTS.PROGRESS
        ? `${PREFIX}progress`
        : t === EVENTS.ERROR
            ? `${PREFIX}error`
            : t === EVENTS.COMPLETED
                ? `${PREFIX}completed`
                : t === EVENTS.CANCELLED
                    ? `${PREFIX}cancelled`
                    : t === EVENTS.DEBUG
                        ? `${PREFIX}debug`
                        : `${PREFIX}${t}`;

export async function ensurePostNotificationsPermission() {
    if (Platform.OS !== 'android') return true;
    if (Platform.Version < 33) return true;

    try {
        const has = await PermissionsAndroid.check(
            'android.permission.POST_NOTIFICATIONS',
        );
        if (has) return true;

        const res = await PermissionsAndroid.request(
            'android.permission.POST_NOTIFICATIONS',
        );
        return res === PermissionsAndroid.RESULTS.GRANTED;
    } catch (e) {
        console.log(
            '[BackgroundUploader] POST_NOTIFICATIONS check/request failed',
            e,
        );
        return false;
    }
}

function wireHandlersOnce(handlers, initialUploadId) {
    if (!uploaderEmitter) {
        return {
            getKnownId: () => null,
            unsubscribe: () => {},
        };
    }

    let knownId = initialUploadId || null;
    const subs = [];

    const safe = (fn) => (data) => {
        try {
            fn && fn(data);
        } catch (e) {
            console.warn(e);
        }
    };

    const makeFiltered = (cb) => (payload) => {
        if (!knownId && payload && typeof payload.uploadId === 'string') {
            knownId = payload.uploadId;
        }
        if (!knownId || payload?.uploadId === knownId) {
            cb(payload);
        }
    };

    if (handlers && handlers.onProgress) {
        subs.push(
            uploaderEmitter.addListener(
                ev(EVENTS.PROGRESS),
                makeFiltered(
                    safe((payload) => {
                        if (Platform.OS === 'ios') {
                            const p = payload?.progress;
                            if (typeof p !== 'number' || Number.isNaN(p)) return;
                        }
                        handlers.onProgress(payload);
                    }),
                ),
            ),
        );
    }

    if (handlers && handlers.onError) {
        subs.push(
            uploaderEmitter.addListener(
                ev(EVENTS.ERROR),
                makeFiltered(safe(handlers.onError)),
            ),
        );
    }
    if (handlers && handlers.onCompleted) {
        subs.push(
            uploaderEmitter.addListener(
                ev(EVENTS.COMPLETED),
                makeFiltered(safe(handlers.onCompleted)),
            ),
        );
    }
    if (handlers && handlers.onCancelled) {
        subs.push(
            uploaderEmitter.addListener(
                ev(EVENTS.CANCELLED),
                makeFiltered(safe(handlers.onCancelled)),
            ),
        );
    }




    const unsubscribe = () => {
        while (subs.length) {
            try {
                subs.pop().remove();
            } catch (e) {
                // ignore
            }
        }
    };

    return {
        getKnownId: () => knownId,
        unsubscribe,
    };
}

async function startUpload(options, handlers) {
    if (!BackgroundUploader) {
        throw new Error('Native module BackgroundUploader not linked');
    }
    if (!uploaderEmitter) {
        throw new Error('NativeEventEmitter for BackgroundUploader not available');
    }

    // Android permissions only (iOS untouched)
    await ensurePostNotificationsPermission();

    const opts = { ...(options || {}) };
    let uploadId = opts.uploadId || opts.clientUploadId;

    if (!uploadId) {
        uploadId = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
        opts.clientUploadId = uploadId;
    }

    // Wire handlers filtered by uploadId
    const { unsubscribe } = wireHandlersOnce(handlers, uploadId);

    const json = JSON.stringify(opts);

    await BackgroundUploader.startUploadInService(json);

    return { uploadId, unsubscribe };
}

function addListener(eventType, uploadIdOrListener, maybeListener) {
    if (!uploaderEmitter) {
        console.warn(
            '[BackgroundUploader] addListener called but NativeEventEmitter is missing',
        );
        return { remove() {} };
    }

    // iOS-only safeguard: if someone tries to listen to DEBUG on Android, no-op
    if (eventType === EVENTS.DEBUG && Platform.OS !== 'ios') {
        return { remove() {} };
    }

    const name = ev(eventType);

    if (typeof uploadIdOrListener === 'function') {
        return uploaderEmitter.addListener(name, uploadIdOrListener);
    }

    const wantedId = uploadIdOrListener;
    const listener = maybeListener;

    return uploaderEmitter.addListener(name, (data) => {
        if (!wantedId || (data && data.uploadId === wantedId)) {
            try {
                listener && listener(data);
            } catch (e) {
                console.warn(e);
            }
        }
    });
}

function getFileInfo(path) {
    if (!BackgroundUploader) {
        return Promise.reject(new Error('BackgroundUploader not linked'));
    }

    return BackgroundUploader.getFileInfo(path).then((data) => {
        if (data && data.size) data.size = +data.size;
        return data;
    });
}

function startUploadInService(options) {
    if (!BackgroundUploader) {
        return Promise.reject(new Error('BackgroundUploader not linked'));
    }
    return BackgroundUploader.startUploadInService(JSON.stringify(options || {}));
}

function startUploadLegacy(options, handlers) {
    return startUpload(options, handlers);
}

function cancelUpload(uploadId) {
    if (!BackgroundUploader) {
        return Promise.reject(new Error('BackgroundUploader not linked'));
    }
    if (typeof uploadId !== 'string') {
        return Promise.reject(new Error('Upload ID must be a string'));
    }
    return BackgroundUploader.cancelUpload(uploadId);
}

function stopAllUploads() {
    if (!BackgroundUploader) {
        return Promise.reject(new Error('BackgroundUploader not linked'));
    }
    return BackgroundUploader.stopAllUploads();
}

const Upload = {
    startUpload,
    startUploadInService,
    startUploadLegacy,
    addListener,
    getFileInfo,
    cancelUpload,
    stopAllUploads,
    EVENTS,
    ensurePostNotificationsPermission,
};

export default Upload;