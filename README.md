# Face WD Mi Band 7

Custom ZeppOS watchface for **Xiaomi Smart Band 7** / **Mi Band 7**, derived from the original Classic WatchDrip watchface and adapted for personal CGM usage.

This project is intended to work together with the ZeppOS WatchDrip miniapp and the Android WatchDrip / xDrip data chain.

The watchface is designed specifically for glucose values in **mg/dL**. CGM values and deltas are expected to use the mg/dL format; delta values are displayed as an optional sign followed by one or two integer digits. mmol/L decimal values are not part of the supported layout requirements.

## Preview

| Normal mode | Always-on display |
|---|---|
| ![Mi Band 7 WatchDrip watchface in normal mode](docs/images/watchface-normal-mode.png) | ![Mi Band 7 WatchDrip watchface in always-on display mode](docs/images/watchface-aod-mode.png) |

Normal mode includes the WatchDrip history graph and battery indicator. AOD retains the time and current WatchDrip values while omitting the graph and other normal-mode-only elements.

## Origin / references

This repository is based on:

- Original watchface repository:  
  https://github.com/miguelavh/new-classic-wface-miband7-watchdrip

- ZeppOS WatchDrip companion miniapp reference:  
  https://github.com/bigdigital/zeppos_watchdrip_app

- WatchDrip Android / xDrip Mi Band project information:  
  https://www.patreon.com/xdrip_miband

## Current customizations

Compared to the original watchface, this version includes:

- a layout dedicated to CGM use on the 192 x 490 px Mi Band 7 canvas;
- Italian top date format, for example `mar 22/06/26`;
- large bitmap CGM digits with normal, low, and high color sets;
- a full-width WatchDrip history graph in normal mode;
- normalized trend-arrow canvases;
- dedicated age and signed integer delta fields;
- a fixed-shape battery indicator with a real percentage and three color bands;
- a Settings menu with Light, persistent Test mode, and Back;
- an AOD layout that retains time and WatchDrip data while omitting settings, date, graph, and battery;
- removal of the original complication system and its unused assets.

## Current layout

The current implementation is the source of truth. The main geometry is:

| Element | x / y / w / h |
|---|---:|
| Settings | `80 / 11 / 32 / 32` |
| Date | `0 / 52 / 192 / 34` |
| Time | `10 / 90 / 171 / 65` |
| Graph | `0 / 155 / 192 / 158` |
| CGM | `0 / 313 / 132 / 81` |
| Trend | `132 / 327 / 60 / 65` |
| Age | `0 / 398 / 132 / 54` |
| Delta | `122 / 389 / 60 / 60` |
| Battery | `62 / 452 / 69 / 38` |

The graph is always visible in normal mode. The editable graph group can select the graph presentation, but `CUSTOM_WIDGETS.NONE` does not hide the graph or change the clock layout.

Battery color thresholds are: red at 20% or below, yellow from 21% through 50%, and green above 50%. The battery shape remains completely filled; only its color changes.

## Test mode

The Settings menu exposes a persistent Test toggle. While enabled, real WatchDrip responses do not overwrite mock data. Nine scenarios cycle every five seconds and cover low, normal, high, stale, textual LOW/HIGH, diagonal rise with `+26`, no-data, and loader states.

Test mode is intended for physical-device layout checks. Turn it off to resume real data immediately.

## AOD

AOD uses the same approved positions for time, CGM, trend, age, delta, stale, and loader. It does not create Settings, date, graph, battery, the battery sensor, the editable graph group, or the normal Bluetooth status widget.

## Tested environment

Tested with:

- Xiaomi Smart Band 7 / Mi Band 7
- Zepp Developer Mode
- Zeus CLI 1.8.2
- zpm 3.3.1
- Node.js v24.13.0
- npm v11.6.2

Newer Zeus CLI versions were tried during setup and were not considered reliable for this project, so Zeus CLI 1.8.2 is the preferred version unless revalidated.

## Build

```powershell
& "$env:APPDATA\npm\zeus.cmd" build -t mi-band7 --sources 263
```

## Preview / QR code

```powershell
& "$env:APPDATA\npm\zeus.cmd" preview -t mi-band7 --sources 263
```

## Installation through Zepp Developer Mode

The watchface is installed through Zepp Developer Mode. A downloaded `.zab` file cannot normally be installed by opening it directly on Android or on the band.

Prerequisites:

- a Mi Band 7 paired and synchronized with the Zepp app;
- Developer Mode enabled in Zepp;
- Node.js installed on the computer;
- Zeus CLI 1.8.2 installed globally:

```powershell
npm install -g @zeppos/zeus-cli@1.8.2
```

Installation procedure:

1. Clone or download this repository and open a terminal in its root directory.
2. Confirm that the band is connected and normal Zepp synchronization completes successfully.
3. Run the preview command:

   ```powershell
   & "$env:APPDATA\npm\zeus.cmd" preview -t mi-band7 --sources 263
   ```

4. Wait for Zeus to build the package and display its QR code.
5. Open the QR scanner in Zepp Developer Mode and scan the generated code.
6. Keep Zepp open while it completes `Downloading`, `Transferring`, and `Installing`.
7. Confirm that the new watchface appears on the band and in the Zepp Developer Mode list.

The `.zab` attached to a GitHub Release is provided as the archived, reproducible build artifact. It is not presented as a one-tap Android installer. For normal Developer Mode installation, use the repository and the `zeus preview` procedure above.

## Transfer notes

During watchface installation or preview transfer, keep only Zepp active when possible. Physical-device diagnostics showed that an active WatchDrip graph can congest BLE traffic and corrupt the package transfer. Before scanning the QR, select a standard watchface without a graph or keep this face in AOD, where the graph is not created.

Suggested procedure before transfer:

```powershell
adb shell am force-stop com.thatguysservice.huami_xdrip
adb shell am force-stop com.eveningoutpost.dexdrip
adb shell am force-stop com.huami.watch.hmwatchmanager

Start-Sleep -Seconds 3
adb shell monkey -p com.huami.watch.hmwatchmanager 1
```

After the watchface has been installed, reopen xDrip and WatchDrip+ if needed.

Every distributable Developer Mode build should increment both `app.version.code` and `app.version.name`. Zepp 10.8.1 may otherwise remain on `Installing` or retain an older entry even when the band received the package.

If transfer repeatedly fails, confirm normal synchronization, force-stop Zepp, restart Bluetooth, reconnect the band, and retry with the graph inactive. A diagnosed failed transfer reported Android GATT status 143 (`GATT_CONNECTION_CONGESTED`). This is an empirical troubleshooting procedure, not an official ZeppOS guarantee.

## Notes

This is a personal/private customization.

The original work and project idea belong to their respective upstream authors.
