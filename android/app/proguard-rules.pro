# R8 / ProGuard rules for the release build.
#
# minifyEnabled was false until Dec 2026. Play's "DEX code optimization"
# check reported Obfuscation at 1% with a Feb 2027 deadline, so R8 is now
# on. These rules are what keeps a Capacitor app working once it is.
#
# Capacitor's core AAR ships consumerProguardFiles, so the rules that keep
# every `class * extends com.getcapacitor.Plugin` arrive automatically and
# all nine plugins in capacitor.plugins.json survive being loaded by name.
# Everything below is what those consumer rules do NOT cover.

# ---------------------------------------------------------------------
# Capgo (@capgo/capacitor-updater) — the OTA channel.
#
# Copied verbatim from node_modules/@capgo/capacitor-updater/android/
# proguard-rules.pro. That file is wired as proguardFiles, not
# consumerProguardFiles, so it applies to Capgo's own build and never
# reaches ours. Without these, R8 is free to rename the updater's
# internals and OTA delivery breaks — the one failure we could not then
# fix with an OTA.
# ---------------------------------------------------------------------
-keepattributes *Annotation*, Signature

-keep class ee.forgr.capacitor_updater.** { *; }

-keep class com.getcapacitor.Bridge {
    com.getcapacitor.MessageHandler msgHandler;
}

-keep class com.getcapacitor.MessageHandler { *; }

-keep class com.getcapacitor.PluginCall {
    <init>(com.getcapacitor.MessageHandler, java.lang.String, java.lang.String, java.lang.String, com.getcapacitor.JSObject);
}

-keep class * implements com.getcapacitor.PluginHandle {
    public void invoke(java.lang.String, com.getcapacitor.PluginCall);
}

# ---------------------------------------------------------------------
# WebView bridge. Every native method the web layer can call is reached
# only from JavaScript, so R8 sees no caller and would strip it.
# ---------------------------------------------------------------------
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ---------------------------------------------------------------------
# Readable crash reports. Play de-obfuscates stack traces with the
# mapping file bundled into the AAB; these keep the line numbers worth
# mapping while still renaming the source file to "SourceFile".
# ---------------------------------------------------------------------
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
