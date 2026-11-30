# Gemstone Lights Homey App --- Project Notes

**App ID:** `com.miguelcastro67.gemstonelights`\
**Checkpoint:** 2026-10-14 (end-of-session)

## 2026-11-29 handoff

The working tree already has a Pattern converter, local playPattern()
method, and play_pattern Flow action with cached folder and Pattern
selection. This supersedes the October FlowManager and next-step notes.

The no-emit TypeScript check passed. Synthetic Halloween Classic data
and mocked fetch verified the glitter override, parameter values 0 and
60 with names removed, the POST envelope, and HTTP 503 handling.
Neither Homey nor the controllers were contacted.

In daylight, verify the card registers and offers the expected folder
and Pattern. Run Downloaded Patterns / Halloween Classic on House Front
only, then confirm physical playback and currentlyPlaying readback.
Defer intermittent LAN availability and timeout work.

### Flow cards developed offline

- **When**: The active Pattern changes. Fires for observed starts,
  switches and stops, with an empty Pattern name on stop. The first
  successful read after startup or a failed read establishes a baseline.
  Brightness changes within the same Pattern do not fire it.
- **And**: A Pattern is playing, and A solid color is playing. Both use
  the latest successful device refresh and report an error when state
  is unknown. Direct solid color includes the numeric value zero.
- **Then**: Play Pattern remains the existing action.

TypeScript and mocked device/driver checks passed, including manifest
parity, start/stop, unchanged identity, and failed-read recovery.
Homey canvas and runtime checks are pending. In the canvas, check the
three new cards under a Gemstone device and the existing Then card's
folder and Pattern selectors. Check And cards in a Flow without any
light-control actions. Leave When runtime and Then playback for daylight.
No Homey deployment or controller commands were issued for these checks.

### Additional Flow cards

House Front's **A Pattern is playing** And card appeared on the Flow
canvas and returned true during the user's live read-only check.

Added a read-only **Current Pattern** string capability per Gemstone
controller for use as a device Flow tag. Existing devices get the
capability at startup. It shows the observed active Pattern name and
clears for power off, direct color, or a failed playback read. After
reloading the dev build, check the House Front tag in a manual Flow
with the Pattern condition and an office Echo announcement. Leave
light-control actions out of that Flow.

Canvas follow-up: the custom capability did not appear as a device
tag in the user's picker. The app now explicitly registers a global
Flow tag for each paired controller. Look for **Current Pattern
(House Front)** or **Current Pattern (House Side)** among the app tags.
The tag updates and clears from the same read-only playback poll.

Live check passed: both Current Pattern tags appeared under the
Gemstone app ID in the tag picker. A manual Flow with the House Front
Pattern condition announced the correct active Pattern, My True Warm
White 2, on the office Echo. No playback change was requested.

Brightness check follow-up: House Front's spoken Dim Level was 1,
but thresholds 99% and 100% both failed. Added a read-only diagnostic
log to show the raw Hub2 brightness, calculated and requested
percentages, current Dim Level and condition result on the same run.
The live capture showed raw Hub2 brightness 149 of 255, Homey Dim
Level 0.5843, and 58% after rounding. The card correctly rejected the
requested 100%. The earlier spoken value of 1 did not match the raw
Dim Level captured during the card evaluation.
The user verified the live boundary on House Front: the 58% threshold
passed and 59% failed, with no change to the lights.
After the user changed brightness to 100% in the Gemstone app, Homey
reported 100% and the 59% threshold passed. The solid-color condition
correctly returned false for an active one-color Pattern. Its direct
solid-color true case remains unverified live.

Live Pattern-change trigger check passed in both directions on House
Front. The user switched between My True Warm White and My True Warm
White 2 in the Gemstone app, and the office Echo announced each new
Pattern name. The Homey-originated Play Pattern action is a separate
check and was not exercised by those switches.

The first Homey Play Pattern attempt for My True Warm White failed
conversion before a playback request was sent. The converter now names
missing fields in its error. Capture the names before deciding how to
map this cloud record to the Hub2 payload.
The retry identified backgroundColor and direction as missing from
the merged cloud data for My True Warm White. Capture the Hub2's
reported Pattern for this exact preset before choosing fallback
values. The earlier Halloween Classic capture is a different preset.

House Front reported backgroundColor 0 and direction 0 for My True
Warm White when selected through the official app. The converter uses
those values only for missing fields on that named preset. It preserves
explicit values and still rejects missing fields for other Patterns.
The temporary readback log was removed. Homey playback remains to be
verified after reloading the dev build.

My True Warm White 2 separately failed conversion because direction
was missing. A read-only House Front capture confirmed direction 0
for that preset. The converter now fills in only the missing direction
for this second named preset and preserves explicit values.

Live Play Pattern retest passed on House Front after reloading the
dev build. Homey switched playback to My True Warm White and then
back to My True Warm White 2. The office Echo announced the expected
Pattern after each switch. This verifies both preset-specific fallbacks
through the Homey action, Hub2 playback, and the Pattern-change Flow.
Other presets and the direct solid-color condition's true case remain
unverified live. Next session: continue adding and testing Flow cards.

Added an And card for a specific Pattern. It shares the Play Pattern
folder and Pattern selectors and compares the selected playback ID
with the controller's latest observed active Pattern. It only reads
cached state. For the live check, select the currently playing preset
on House Front, then select the other warm-white preset and retest
without any playback action. Expect true, then false.

Live check passed on House Front with My True Warm White 2 playing:
selecting My True Warm White returned false, and selecting My True
Warm White 2 returned true. The user noted that the title shows the
Pattern first even though its picker requires a folder selection.
The condition now shows the folder first, matching the Play Pattern
action, and its hint explains the folder-then-Pattern selection order.
The user confirmed the revised wording after reloading Homey. They
also ran the app-level Refresh Gemstone catalog action and saw the
refresh reflected in the PowerShell dev console.

The solid-color When card appeared on the canvas. It now includes a
local Solid color text tag with the observed packed color as eight
hex digits, or "No active solid color" when leaving direct color.
The tag does not assume a channel order or translate to a color name.
After reload, use the trigger's tag in the Echo announcement and check
the direct-color And card during the same test window.

Added the device-level Play solid color action. It accepts an
eight-digit Gemstone color code and sends the direct color using the
same playback envelope as Play Pattern. The direct-color write shape
is inferred from the observed playback readback and remains unverified
on the Hub2. Test using a known code on House Front and restore the
warm-white Pattern with a separate manual Play Pattern action.

Added a per-controller Current Solid Color app tag, available in
manual Flows. It uses the same eight-digit code as the change trigger
and shows "No active solid color" when playback is a Pattern, the
controller is off, or the playback read fails. After reload, look for
Current Solid Color (House Front) in the Gemstone app tag group.

Picker follow-up: Homey supports a native RGB color argument. Keep
the exact-code action for replay. Verify Hub2 byte order before adding
the picker action. A reverse check can use an eight-digit code with
distinct bytes in the Homey action and compare the Gemstone app's
numeric channel readout if available.

Live reverse check: Homey's Play solid color action sent 12345600 on
House Front and visibly changed playback. The Gemstone app displayed
00563412, the same bytes in reverse order. Labeled slider values are
still needed to confirm which byte represents each RGBW channel before
wiring the native RGB picker. The user then confirmed the labeled
sliders for the same sample: red 0, green 86, blue 52, white 18.
This establishes the Homey action's packed byte order as W, B, G, R.
Added a separate Pick solid color action using Homey's RGB picker.
The picker uses that name in both the card list and the Flow canvas
to distinguish it from the exact-code Play solid color action.
It sets the dedicated white byte to zero; the exact-code action can
still replay colors that use white. After reloading the dev build,
the user confirmed the renamed Pick solid color card and palette in
the Homey UI. TypeScript and mocked RGB-to-Hub2 conversion checks
passed. Live picker playback is pending. The exact-code action was
already verified live on House Front.

Live House Front testing confirmed the switch to direct color and
restoration of the warm-white Pattern. The user observed both When
cards firing on each mode switch. The triggers now fire only for the
new active mode, including same-mode changes to a different Pattern or
color. Power-off fires neither. Current-value tags still update or
clear independently. Recheck the two mode switches after reload.

Live retest passed after reload. House Front announced the solid-color
trigger on entry and on a second direct color, then announced only the
Pattern trigger when My True Warm White 2 was restored.

- When: The active solid color changes. Fires on observed direct-color
  start, change or stop. Startup and recovery reads establish a baseline.
- And: Pattern brightness is at least the selected percentage. Uses
  the latest observed active Pattern and rounds to a whole percent.
- Then: Refresh Gemstone catalog. Uses the existing cloud catalog
  refresh and requires the app's cloud initialization. It has no Hub2
  playback operation.

Check card visibility in the Homey canvas. Test the And card in a
Flow without light-control actions. Schedule live playback for daylight.

The no-emit TypeScript check and mocked Flow checks passed for color
zero, duplicate color suppression, the brightness threshold, catalog
refresh dispatch, and Compose/manifest parity. Homey was not deployed.
The working tree still has hardcoded development credentials in app.ts.
Remove those before sharing or committing the app.

## Goal

Build a native Homey Pro integration for Gemstone Lights Hub2. Use the
Hub2 LAN API for normal runtime control where practical and Gemstone
Cloud for account/catalog metadata. Gemstone remains the editor for
physical setup, Zones, Patterns and Designs; Homey consumes those
objects for automation.

## Test installation

  Name          Local IP          Cloud ID         Pixels
  ------------- ----------------- ---------------- -----------------
  House Front   `192.168.1.233`   `h2-1094-t5k4`   `[160,100,0,0]`
  House Side    `192.168.1.118`   `h2-1075-2q9f`   `[89,0,0,0]`

Device Group **Whole House**: `g_c6c5c651-b9e1-49c3-ab7c-d416c795e318`,
containing both controllers.

## Local Hub2 API --- verified

-   `GET /device-state/hub-settings`
-   `GET /device-state/currently-playing`
-   `POST /device-control/play`
-   Power and brightness writes work locally.
-   Brightness preserves the currently running Pattern.
-   Direct solid-color playback is represented as `{ onState, color }`
    with no Pattern.
-   Pattern playback is represented under `currentlyPlaying.pattern`.
-   `CurrentlyPlaying.pattern` and `color` are therefore optional
    alternatives.
-   `refreshState()` updates Homey `dim` only when Pattern data is
    present.
-   Both Hub2 controllers operate independently.

### Local availability / polling behavior

The app now tracks repeated polling failures, can mark a Hub2
unavailable, and automatically restores availability after communication
resumes. House Front has intermittently refused TCP/HTTP connections
even while the Gemstone mobile/cloud path remained usable. Turning
**Allow Local Commands** OFF and back ON in the Gemstone app restored
the Hub2 local HTTP service without restarting the Homey app.

ICMP ping is not a valid Hub2 health check.

The polling interval is currently **60 seconds** for stability
observation. `GemstoneClient` contains a `fetchWithTimeout()` helper,
but the active local calls are presently using bare `fetch()` while the
Hub2 behavior is being isolated. Timeout/error hardening remains open.

An overnight stability run is starting from this checkpoint.

## Cloud authentication

AWS Cognito SRP authentication works using `amazon-cognito-identity-js`.
The login username is the Gemstone account email.

Temporary development credentials must never be committed. At this
checkpoint the temporary hardcoded credentials are being removed before
the overnight run/source-control work. Production credential entry,
secure persistence and Cognito session refresh remain to be implemented.

## Typed cloud client

Production methods currently include:

-   `getHomegroups()`
-   `getDevices(homegroupId)`
-   `getZones(deviceId)`
-   `getDesigns(deviceId)`
-   `getPatternFolders()`
-   `getPatterns(folderId)`

Verified list responses use an outer `{ data: ... }` envelope.

No dedicated Device Group endpoint has been established. Device Groups
are normalized from Homegroup `deviceGroupIds` and each Device's
`deviceGroups` map.

## Catalog / cache

`GemstoneCatalogManager` owns the cloud catalog. The app owns the cloud
client, catalog manager and `FlowManager`.

The catalog currently contains:

``` text
homegroups:   1
devices:      2
deviceGroups: 1
zones:        2
designs:      4
folders:      31
patterns:     295
```

### Important Pattern endpoint discovery

Earlier catalog loads reported 9,052 and later 9,145 Pattern entries.
Those counts were duplicates, not distinct Patterns.

`GET /folders/pattern/list?folderId=...` was experimentally shown to
return the **same global set of 295 Pattern records regardless of the
valid folder ID supplied**. Each Pattern's own `folderId` identifies its
actual folder.

The catalog now:

1.  Retrieves the 31 Pattern folders.
2.  Calls `getPatterns()` only once using one valid folder ID.
3.  Receives 295 Patterns.
4.  Distributes those Patterns locally by `pattern.folderId`.

This reduced the Pattern retrieval from 31 redundant requests to 1 and
corrected the catalog from 9,145 stored Pattern references to 295 real
records.

The `folderId` query parameter is still supplied because it has not been
proven optional.

### Downloaded Patterns / Halloween Classic

The API folder named **Downloaded Patterns** has folder ID:

`b55cb0ac-49d4-418c-8f56-742f41677b7d`

It currently contains **76 Patterns**. The Gemstone UI's **My
Downloads** presentation appears to correspond to this content, but that
UI/API naming relationship has not been directly proven.

`Halloween Classic` is one of the 76 downloaded Patterns.

Its cloud record contains both `patternData` and
`userModifiedPatternData`. The two differ materially:

-   `patternData.animation = "wave"`
-   `userModifiedPatternData.animation = "glitter"`

A read-only capture of the actual Hub2 `currentlyPlaying.pattern` while
Halloween Classic was selected in the Gemstone app showed:

-   name: `Halloween Classic`
-   animation: `glitter`
-   brightness: `127`
-   speed: `128`
-   direction: `0`
-   colors: `[13657986, 7744592, 283903, 655879, 1084925]`
-   extra parameter values: `0` and `60`
-   ID: `71b8eb9a-4a1b-4575-89b6-f206954755cb`
-   referencePatternId: `21cf401d-338b-423f-800c-8cae87e7bd46`

This proves Gemstone uses the downloaded Pattern's
**`userModifiedPatternData`** for this playback case, with a local Hub2
representation that also includes fields such as `direction` and
`referencePatternId` and strips descriptive names from
`extraParameters`.

The temporary `RAW CURRENTLY PLAYING` logger used for this discovery has
been removed.

## FlowManager

`src/managers/FlowManager.ts` exists and is initialized after the
catalog loads. It currently has no Flow cards.

`FlowManager` must consume the cached `GemstoneCatalogManager`; it
should not make direct cloud catalog calls.

The built-in Homey `onoff` capability already supplies normal power Flow
actions, so a redundant custom on/off card is unnecessary.

## Immediate next step

After reviewing the overnight stability run:

1.  Add the smallest temporary local `playPattern()` path.
2.  Construct a Hub2-compatible Pattern payload from the cached
    Halloween Classic record.
3.  Deliberately test against **House Front only**.
4.  Prove Homey can switch House Front to Halloween Classic.
5.  Remove/convert temporary test code into the permanent Pattern-play
    architecture.
6.  Only then build Pattern Flow cards around the proven mechanism.
