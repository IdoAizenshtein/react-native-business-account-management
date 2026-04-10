############################################
## React Native / Hermes / JSI – Core
############################################
-keepattributes *Annotation*,Signature,EnclosingMethod,InnerClasses,Exceptions,Record,SourceFile,LineNumberTable
-keepclasseswithmembernames class * { native <methods>; }   # JNI

-keep,allowobfuscation @interface com.facebook.proguard.annotations.DoNotStrip
-keep @com.facebook.proguard.annotations.DoNotStrip class *
-keepclassmembers class * { @com.facebook.proguard.annotations.DoNotStrip *; }

-keep class com.facebook.react.** { *; }
-dontwarn com.facebook.react.**
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.jni.**
-keep class com.facebook.hermes.** { *; }
-dontwarn com.facebook.hermes.**
-keep class com.facebook.hermes.reactexecutor.** { *; }
-keep class com.facebook.hermes.intl.** { *; }   # לעתים נדרש ל-Intl

# Turbomodules / Bridge / UIManager
-keep class com.facebook.react.turbomodule.** { *; }
-dontwarn com.facebook.react.turbomodule.**
-keep class com.facebook.react.bridge.** { *; }
-keep class com.facebook.react.uimanager.** { *; }

# New Architecture – Fabric
-keep class com.facebook.react.fabric.** { *; }
-dontwarn com.facebook.react.fabric.**
-keep class com.facebook.yoga.** { *; }   # Yoga layout

# SoLoader – לעתים נדרש (בפרויקטים מסוימים)
-keep class com.facebook.soloader.** { *; }
-dontwarn com.facebook.soloader.**

# Victory-Native (cartesian engine) + Skia backend
-keep class com.shopify.reactnative.skia.** { *; }
-dontwarn com.shopify.reactnative.skia.**
-keep class com.formidable.oss.victory.** { *; }
-dontwarn com.formidable.oss.victory.**

############################################
## RN ספריות נפוצות שאתה משתמש בהן
############################################
# Reanimated / Gesture Handler / Screens / SafeArea
-keep class com.swmansion.reanimated.** { *; }
-dontwarn com.swmansion.reanimated.**
-keep class com.swmansion.gesturehandler.** { *; }
-dontwarn com.swmansion.**
-keep class com.swmansion.rnscreens.** { *; }
-dontwarn com.swmansion.rnscreens.**
-keep class com.th3rdwave.safeareacontext.** { *; }
-dontwarn com.th3rdwave.safeareacontext.**

# react-native-svg (נדרש ל-victory-native)
-keep class com.horcrux.svg.** { *; }

# WebView / Vector Icons / FastImage / BootSplash / DeviceInfo / CameraRoll
-keep class com.reactnativecommunity.webview.** { *; }
-dontwarn com.reactnativecommunity.webview.**
-keep class com.oblador.vectoricons.** { *; }
-dontwarn com.oblador.vectoricons.**
-keep class com.d11.fastimage.** { *; }
-dontwarn com.d11.fastimage.**
-keep class com.zoontek.rnbootsplash.** { *; }
-dontwarn com.zoontek.rnbootsplash.**
-keep class com.learnium.RNDeviceInfo.** { *; }
-dontwarn com.learnium.RNDeviceInfo.**
-keep class com.reactnativecommunity.cameraroll.** { *; }
-dontwarn com.reactnativecommunity.cameraroll.**

# Camera (mrousavy) – אם קיים בפרויקט
-keep class com.mrousavy.camera.** { *; }
-dontwarn com.mrousavy.camera.**

############################################
## Google Firebase (אם בשימוש)
############################################
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**
-keep class com.google.firebase.messaging.** { *; }
-dontwarn com.google.firebase.messaging.**

############################################
## Kotlin / Coroutines
############################################
-keep class kotlin.** { *; }
-dontwarn kotlin.**
-keep class kotlinx.coroutines.** { *; }
-dontwarn kotlinx.coroutines.**
-dontnote kotlin.**
-dontnote kotlinx.**

############################################
## OpenCV (אם בשימוש)
############################################
-keep class org.opencv.** { *; }
-dontwarn org.opencv.**

############################################
## Android components (Services / Receivers שהגדרת)
############################################
-keep class ** extends android.app.Service { *; }
-keep class ** extends android.content.BroadcastReceiver { *; }

-keep class androidx.activity.result.** { *; }
-keep class androidx.activity.ComponentActivity { *; }
-keep class androidx.core.** { *; }