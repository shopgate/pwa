---
name: dev-environment
description: Run the local PWA inside the native app on an Android emulator and fix what goes wrong there. Use when the app hangs on the splash screen, can't reach the dev server or Metro, when a change needs test content (a local extension, test files such as PDFs), or when browser behaviour depends on the emulator's Chrome version.
---

# Run the local PWA in the app

## Start

- PWA dev server: `npm start` (`sgconnect frontend start`, port 6060). `npm run start-cloud` also connects the backend.
- The app loads the PWA from `ip` and `startpageIp` in `.sgcloud/frontend.json`. Change them only with `sgconnect frontend setup`, never by hand, then restart the dev server.
- A debug build of the native app (the separate `react-native-engage` repo) also needs Metro: `npm start` there (port 8081). The Android emulator reaches it at `10.0.2.2:8081`, or run `npm run android-adb` there (`adb reverse tcp:8081 tcp:8081`).
- `adb` and the emulator live in `~/Library/Android/sdk/platform-tools` and `~/Library/Android/sdk/emulator`; `emulator -list-avds` lists the virtual devices.

## The app hangs on the splash screen

1. Compare the Mac's IP (`ipconfig getifaddr en0`) with `ip` in `.sgcloud/frontend.json`. After a network change they differ; that is the usual cause. Run `sgconnect frontend setup` and restart the dev server.
2. Check that the emulator reaches the dev server: `adb shell "toybox nc -w 3 <ip> 6060 </dev/null && echo open || echo closed"`.
3. "Cannot connect to Metro": Metro isn't running. Start it in `react-native-engage`.
4. The first start of a new emulator can take a minute or two. Wait before you debug.
5. App logs: `adb logcat -d --pid=$(adb shell pidof com.shopgate.apps.engage | tr -d '\r') | grep ReactNativeJS`.

"non-whitelisted WebView source" warnings come from the bridge source policy the backend sends at app start. In report-only mode they block nothing; ignore them.

## Test content

- **Local extension:** create `extensions/<name>/` (gitignored) with an `extension-config.json` whose id is `@shopgate-local/<name>`, and a portal component under `frontend/portals/`. Attach it with `sgconnect extension attach <name>` (`.sgcloud/attachedExtensions.json` lists what is attached) and restart the dev server. When done: `sgconnect extension detach <name>` and delete the folder.
- **Test files** (PDFs, images): serve a scratch folder with `python3 -m http.server 6070 --bind 0.0.0.0`. The app reaches it at `http://<Mac IP>:6070/`.

## The emulator's browser

- Chrome Custom Tabs (`InAppBrowser.openLink`) open in the device's default browser. Check it and Chrome's version:
  - `adb shell cmd role get-role-holders android.app.role.BROWSER`
  - `adb shell dumpsys package com.android.chrome | grep -m1 versionName`
- Chrome shows PDFs inline from version 136; older versions download them.
- System images without Google Play (`google_apis`) have no Play Store, so their Chrome can't be updated. To test with a current Chrome, create a device in Android Studio's Device Manager with a "Google Play" system image and update Chrome in the Play Store. Snapshot, December 2026: the Android 16 (API 36) image shipped Chrome 134.
