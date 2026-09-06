# WatchDrip / Xiaomi Smart Band 7 / Zepp Developer Mode operational notes

## Environment

- Device: Xiaomi Smart Band 7
- ZeppOS target: `mi-band7`
- Device source: `263`
- Zepp Android package: `com.huami.watch.hmwatchmanager`
- WatchDrip+ package: `com.thatguysservice.huami_xdrip`
- xDrip package: `com.eveningoutpost.dexdrip`

Original Classic reference: <https://watchdrip.org/watchface/wf-miband7classic-v6/>

The referenced watchface was `Classic WD mBnd7`, author `nimrod100`, version `1.0.0`, app ID `28968`.

## Main findings

The Classic face can appear only under Zepp Developer Mode rather than the normal watchface store. A face already installed on the band cannot be extracted directly through normal ADB access, and the accessible `/sdcard` paths did not contain a reusable package.

The local `Watchdrip WF` project was not identical to the Classic face. Always verify the Zeus target and device source before building. For this repository, use target `mi-band7` and source `263`.

`zeus preview` is not merely a visual preview in this workflow: it builds the package, hands it to Zepp on the phone, and can initiate installation on the band through Developer Mode.

Transfer failures observed during development were not general Bluetooth failures. They depended on Zepp Developer Mode state, package identity, and the currently selected watchface. A failed capture showed repeated BLE GATT write failures with status `143` (`GATT_CONNECTION_CONGESTED`), while the same package installed successfully after a light reset of Zepp and Bluetooth.

Device testing also indicates that leaving the WatchDrip graph active during installation can generate enough BLE traffic to congest and corrupt the package transfer. Before installing a watchface, select a standard Zepp watchface without a live graph. Alternatively, keep this face in AOD while the band is awake: its AOD layout does not create the graph, so the graph cannot generate update traffic during the transfer. This is a project-specific operational finding from physical-device tests, not a documented ZeppOS platform guarantee.

After installation, `No data` usually indicates that the WatchDrip data chain needs to be reactivated. Open xDrip, then WatchDrip+, confirm the local endpoint, and allow time for a fresh update.

## Useful ADB checks

```powershell
adb devices
adb shell monkey -p com.huami.watch.hmwatchmanager 1
adb shell monkey -p com.thatguysservice.huami_xdrip 1
adb shell monkey -p com.eveningoutpost.dexdrip 1
adb shell dumpsys package com.huami.watch.hmwatchmanager | findstr /i "versionName versionCode"
adb shell dumpsys package com.thatguysservice.huami_xdrip | findstr /i "versionName versionCode"
adb shell am start -a android.intent.action.VIEW -d "http://127.0.0.1:17580/info.json"
```

These commands are diagnostic or launch applications; they do not replace validation on the physical band.

## App ID warning

An earlier local source used app ID `28963`, while the referenced Classic face used `28968`. A mismatched app ID can allow the face to appear while preventing messages from reaching the expected WatchDrip channel. Verify package identity whenever the UI works but CGM data does not arrive.

The current redesigned project uses its own app ID from `app.json`; do not copy the historical Classic ID blindly.

## Custom GCM variant history

The custom variant was created from the Classic source as a separate face. Work included removing upper editable widgets, simplifying complications, reducing runtime load, replacing the PAI and weather options, and fixing assets that Zeus rejected because `None.png` was too small.

Legacy weather, complication styles, and unused assets were removed after the redesigned package passed a physical-device test. The current implementation and `README.md` define the supported public behavior.

## Transfer troubleshooting sequence

1. Confirm that the phone sees the band and normal synchronization works.
2. Before starting the transfer, select a standard Zepp watchface without a graph, or leave this face in AOD so its graph is not active.
3. Return to Developer Mode and remove the obsolete developer entry when possible.
4. Ensure the new build has a new version code and version name.
5. Scan the new QR and wait for Downloading, Transferring, and Installing.
6. Confirm that Zepp stores the new entry and that the band actually runs the expected build.
7. Open xDrip and WatchDrip+ if CGM data remains absent.

Zepp `10.8.1-play` introduced an important behavior: QR scanning can start download, transfer, and installation automatically. It may also remain stuck at `Installing` or retain an older entry when consecutive packages reuse the same app ID and version. Removing the visible entry alone proved insufficient in at least one controlled test. Increment the package version for every distributable test build.

## Downgrade test

A signed Zepp `10.7.3-play` bundle was tested as a downgrade from 10.8.1 while retaining user data. Android accepted the package because the signatures matched, but Zepp crashed at startup. Logcat showed a Room database downgrade from schema 12 to 11 with no migration path. Reinstalling 10.8.1 restored compatibility.

Therefore, do not downgrade Zepp with current data unless data loss and re-pairing are explicitly accepted. Do not clear Zepp data as routine transfer troubleshooting.

## Current source of truth

This file preserves public operational history. For current layout geometry, test scenarios, AOD behavior, battery rules, and release procedure, use `README.md` and the current implementation. The implementation takes precedence over obsolete historical experiments.
