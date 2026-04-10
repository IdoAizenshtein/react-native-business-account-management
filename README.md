# BiziboxUI – Android React Native Modernization

## 📘 Overview
**BiziboxUI** is a modernized React Native Android application built for document scanning, image processing, and background data synchronization.  
This project represents a full architectural and technological upgrade from an older RN 0.71/Android 33 codebase to a new, future-proof platform based on **React Native 0.81.4** and **Android API 36**, fully compliant with the latest **Google Play** and **Android 15+** requirements.

---

## 🚀 Key Highlights

| Category | Before | After |
|-----------|---------|--------|
| React Native | 0.71.4 | **0.81.4** |
| Android SDK | API 33 | **API 36** |
| NDK | 23.1.7779620 | **28.0.12433566 (16KB compatible)** |
| OpenCV | 3.4.10 | **4.12.0 (rebuilt JNI)** |
| Gradle | 7.5.1 | **8.14.3** |
| Kotlin | 1.6.x | **2.1.20** |
| AGP | 7.3.1 | **8.11.0** |

**Core improvements:**
- 16KB page-size support (Android 15+)
- Native background uploads with Foreground Service
- OpenCV 4.12.0 rebuilt for Android 36
- React Navigation v7 migration
- Redux Toolkit-based state management rewrite
- Google Play permissions compliance (Photo Picker)
- Native Google reCAPTCHA (Android) integration
- Significant performance, stability, and size reduction

---

## 🧱 Tech Stack

- **Frontend:** React Native 0.81.4 (Hermes)
- **State Management:** Redux Toolkit (RTK), redux-persist
- **Navigation:** React Navigation v7 (Stack, Drawer, Tabs)
- **UI:** RNEUI v4, Skia, FlashList, Reanimated v4
- **Native Core:** Java (Android)
- **Build Tools:** Gradle 8.14.3, AGP 8.11.0, Kotlin 2.1.20
- **NDK:** 28.0.12433566 (supports 16KB page size)
- **Computer Vision:** OpenCV 4.12.0 (custom JNI build)
- **Networking:** OkHttp 4.12.0
- **Cloud:** Firebase (App + Messaging)
- **Testing:** Jest + RN Test Renderer
- **Node:** ≥ 20.0.0

---

## 🧭 Architecture Highlights

### 🔹 React Navigation (v7)
- Full migration from v6 to v7
- Modular navigation structure (Root/Stack/Drawer/Tabs)
- Typed route params and deep-link integration
- Optimized back-stack behavior

### 🔹 Redux State Management
- Legacy reducers replaced with **Redux Toolkit slices**
- Async flows handled via `createAsyncThunk`
- Improved persist and rehydration
- Domain-driven structure (`auth`, `user`, `ui`, `uploads`, etc.)

### 🔹 Performance
- FlashList for high-density lists
- Skia GPU rendering
- Optimized Reanimated v4 hooks
- Removed blocking JS operations
- Minimized startup time and bundle size

---

## ⚙ Native Android Layer

### 🏗 Background Upload Service
A fully native **Java Foreground Service** replaces the deprecated `react-native-background-upload`.

- Runs background uploads even when the app is killed or screen is off
- Uses `foregroundServiceType="dataSync"`
- Displays progress notifications
- Communicates back to JS via Headless JS bridge
- Queue management, retry logic, and network awareness
- Fully compliant with Android background execution policy

### 🔔 Notifications
- Implemented with Notification Channels (Android 13+)
- Supports upload progress, completion, and error states

---

## 🧠 OpenCV 4.12.0 Integration

| Component | Old | New |
|------------|-----|-----|
| Version | 3.4.10 | **4.12.0** |
| JNI | Legacy static libs | **Recompiled with NDK 28** |
| API Target | 33 | **36** |
| Size | ~28 MB | **~11 MB** (trimmed) |

**Optimizations:**
- Removed heavy unused modules (`dnn`, `ml`, `objdetect`, `highgui`)
- Retained only `core`, `imgproc`, `imgcodecs`
- Rebuilt `libopencv_core.so` with `-Wl,-z,max-page-size=16384`
- Enhanced document edge detection and perspective correction
- Added **3D transform** for accurate post-crop flattening

---

## 🔒 Google Play Policy Compliance (Oct 2025)

**Context:**  
Google’s new *Photo and Video Permissions* policy restricts apps from using `READ_MEDIA_IMAGES` or `READ_MEDIA_VIDEO` unless their core purpose requires persistent access.

**Solution Implemented:**
- Removed both permissions from all build variants
- Added a native **Java Photo Picker module** that opens the user’s gallery via `Intent.ACTION_PICK_IMAGES`
- Allows user-initiated, one-time selection of up to **30 images**
- Limits MIME types to those defined by the app (e.g., `image/jpeg`, `image/png`)
- No persistent storage access — 100% policy compliant

**Result:**  
✅ Full Play Store compliance  
✅ User-controlled photo access  
✅ No privacy warnings in submission review

---

## 🔐 Google reCAPTCHA v3 Native Integration (Oct 2025)

### Context
Due to Google’s recent API change, web-based reCAPTCHA tokens (`web client_id`) are no longer valid for native Android apps.

### Implementation
- Created **dedicated native reCAPTCHA identifiers** for Android apps (distinct from web).
- Implemented a native Android module responsible for:
    - Loading the Google reCAPTCHA token from the device
    - Signing and sending the token to the server together with a **unique native app identifier**
- Full coordination with backend engineer *Vlad* to update server-side validation logic.
- Successfully tested and deployed to **Stage**.
- Production rollout scheduled for **Sunday, Oct 26, 2025**.

### Result
✅ reCAPTCHA verification restored for Android users  
✅ Secure token flow between app and backend  
✅ Fully compliant with Google’s native verification requirements

---

## 🏗 Build Configuration

### Gradle Wrapper
```bash
distributionUrl=https\://services.gradle.org/distributions/gradle-8.14.3-bin.zip
```

### Key Flags
```properties
org.gradle.jvmargs=-Xmx6g -XX:+UseParallelGC
newArchEnabled=true
hermesEnabled=true
android.useAndroidX=true
android.enableJetifier=true
reactNativeArchitectures=arm64-v8a
```

### Flavors
| Flavor | Application ID | Description |
|---------|----------------|-------------|
| **prod** | `com.biziboxapp` | Production |
| **dev** | `com.biziboxapp.dev` | Development |

### Build Types
- **Debug:** Fast iteration, no minification
- **Release:** `minifyEnabled=true`, `shrinkResources=true`, ProGuard enabled

---

## 🧩 Manifest & Permissions Overview

**Removed:**
- `READ_PHONE_STATE`, `READ_PHONE_NUMBERS`
- Legacy camera registration (no longer declares itself as system camera)

**Added/Updated:**
- `READ_MEDIA_IMAGES` *(now conditional and limited)*
- `POST_NOTIFICATIONS`
- `FOREGROUND_SERVICE` + `FOREGROUND_SERVICE_DATA_SYNC`
- `ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE`

**Deep Links:**
```xml
https://bsecure.bizibox.biz
https://qa-bsecure.bizibox.biz
```

---

## 🧪 QA & Regression Checklist

| Area | What to Test |
|-------|---------------|
| Background Uploads | Run uploads in background, offline retry, notifications |
| Permissions | Android 13+ prompts, correct handling of photo picker |
| Redux | Persist & rehydrate after process death |
| Navigation | Back-stack behavior, deep-links |
| OpenCV | Edge detection accuracy, 3D crop flattening |
| ABI | arm64-v8a (device) & x86_64 (emulator) builds |
| Play Store | No privacy or permission policy warnings |

---

## 📊 Performance Gains

| Metric           | Before  | After      |
|------------------|---------|------------|
| OpenCV footprint | 28 MB   | **11 MB**  |
| Full APK         | ~125 MB | **~47 MB** |
| AAB              | -       | **~27 MB** |
| Build time (Mac) | ~4 min  | **~2 min** |

---

## 🛠 Installation & Run

```bash
# Clone the repository
git clone git clone https://idoaizenshteinBizibox@bitbucket.org/biziboxteam/biziboxuiapp.git
cd biziboxuiapp

# Install dependencies
yarn install

# Launches the Metro bundler
yarn start:reset

# Run on Android (dev)
yarn android:dev:debug

# Run on iOS (dev)
yarn ios:dev

# Create production build
yarn create:android:apk:prod

# Create production build AAB
yarn create:android:prod:bundle
```

---

## 📋 License
This project is proprietary and distributed under **UNLICENSED** terms.  
All rights reserved © 2025 **Ido Aizenshtein**.

---

## 👨‍💻 Author
**Ido Aizenshtein**  
