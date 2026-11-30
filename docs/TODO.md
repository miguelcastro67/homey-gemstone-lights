# Gemstone Lights Homey App --- TODO

**Updated:** 2026-11-29

## Product direction

Gemstone remains the editor for Zones, Designs, Patterns and physical
setup. Homey retrieves/models those objects for automation, Flow
arguments, tags/tokens and actions.

## Completed / major milestones

### Local Hub2

-   [x] Verify Hub2 local HTTP API.
-   [x] Read Hub settings and current playback.
-   [x] Implement local power and brightness.
-   [x] Preserve running Pattern while adjusting brightness.
-   [x] Manual-IP pairing and local validation.
-   [x] Add `onoff` and `dim`.
-   [x] Pair/control House Front and House Side independently.
-   [x] Establish ICMP ping is not a valid health check.
-   [x] Model direct-color playback with optional Pattern.
-   [x] Prevent solid-color brightness polling crash.
-   [x] Track repeated polling failures.
-   [x] Mark unavailable after repeated failures.
-   [x] Automatically restore availability after successful
    communication.
-   [x] Prove Allow Local Commands OFF → ON can restore a failed Hub2
    local HTTP service without restarting Homey.
-   [x] Reduce polling to 60 seconds for stability testing.
-   [x] Capture local Pattern object shape.
-   [x] Capture local Halloween Classic playback representation.
-   [ ] Review current overnight stability run.
-   [ ] Finalize `fetchWithTimeout()` usage and local error policy.
-   [ ] Investigate delayed/error timestamp discrepancy.

### Cloud / catalog

-   [x] Cognito authentication.
-   [x] Typed Homegroups, Devices, Zones, Designs, Pattern Folders and
    Patterns.
-   [x] Verify `data` response envelope.
-   [x] Normalize Device Groups from Homegroup/Device relationships.
-   [x] Verify Whole House contains both controllers.
-   [x] Add Device Group cache accessors.
-   [x] Add catalog refresh with previous-catalog preservation on
    failure.
-   [x] App owns cloud client/catalog manager.
-   [x] TestHarness uses cached catalog instead of duplicate cloud
    traversal.
-   [x] Determine `/folders/pattern/list?folderId=...` returns the same
    global 295 records for tested folder IDs.
-   [x] Correct catalog Pattern loading from 31 redundant calls to 1
    call.
-   [x] Group the 295 returned Patterns locally by `pattern.folderId`.
-   [x] Verify corrected catalog: 31 folders / 295 Patterns.
-   [x] Verify Downloaded Patterns contains 76 Patterns.
-   [x] Find Halloween Classic in the cloud catalog.
-   [x] Verify Halloween Classic uses `userModifiedPatternData` when
    played through Gemstone.
-   [ ] Determine whether `folderId` query parameter can safely be
    omitted; do not assume.
-   [ ] Define exact user-facing catalog refresh trigger.
-   [ ] Add consistent cloud error handling.
-   [ ] Implement Cognito token/session lifecycle and refresh.

### FlowManager

-   [x] Create `FlowManager`.
-   [x] Initialize it after catalog load.
-   [x] Ensure it consumes `GemstoneCatalogManager`.
-   [x] Implement the first Gemstone Flow cards.
-   [x] Use built-in Homey on/off cards instead of redundant custom
    power cards.
-   [x] Add folder-first Pattern selection for playback and the specific
    Pattern condition; verify both warm-white presets on House Front.
-   [x] Verify the Pattern and brightness conditions, including the
    58% / 59% boundary and the live update to 100%.
-   [x] Verify the Pattern and direct-color triggers fire independently
    when switching modes on House Front.
-   [x] Run the app-level Refresh Gemstone catalog action in Homey and
    observe the refresh in the dev console.
-   [ ] Device Group actions where supported.
-   [ ] Zone/Design actions where supported.
-   [x] Add Current Pattern and Current Solid Color tags and verify
    their values from a manual Flow.
-   [ ] Verify the solid-color condition returns true during direct
    playback. Its false case passed with a one-color Pattern.

## Playback and next live checks

-   [x] Add local `playPattern()` and explicit cloud-to-Hub2 conversion.
-   [x] Apply user-modified Pattern fields and normalize extra parameters
    to values where required.
-   [x] Verify both warm-white Pattern actions on House Front, including
    the preset-specific fallbacks based on Hub2 readback.
-   [x] Verify exact-code Play solid color on House Front.
-   [x] Capture the RGBW slider values and verify the Hub2 byte order.
-   [x] Add Pick solid color with the native Homey RGB palette. Verify
    its label and palette in Homey and its conversion offline.
-   [ ] Verify live playback from Pick solid color on House Front.
-   [ ] Test Halloween Classic on House Front when convenient.
-   [ ] Validate conversion and required fields for additional Patterns.
-   [ ] Remove remaining development-only test scaffolding.

## Authentication / security

-   [ ] Keep local development credentials out of the source-control
    commit and remove hardcoded overrides from the working copy before
    sharing it.
-   [ ] Build Homey account/login setup UX.
-   [ ] Securely persist credentials/session data.
-   [ ] Ensure passwords/tokens can never be committed.

## Device identity / pairing

-   [ ] Decide whether Homey `data.id` should migrate from IP to stable
    Gemstone cloud ID.
-   [ ] Preserve LAN IP as connection metadata/settings.
-   [ ] Consider cloud-assisted pairing.
-   [ ] Preserve manual-IP pairing as fallback.
-   [ ] Consider automatic LAN discovery later.

## Open protocol/domain questions

-   [ ] Exact Zone `lights` encoding.
-   [ ] Full `folderId` / `referenceFolderId` / `referencePatternId`
    semantics.
-   [ ] Complete Animation vocabulary and parameter schemas.
-   [ ] Local Design/Zone playback payloads.
-   [ ] Device Group playback/control semantics.
-   [ ] Whether runtime overrides alter saved objects or current
    playback only.
-   [ ] Saved palette/favorite-color concept, if any.

## Release/documentation

-   [ ] Expand User Guide as real Flow cards/UI are implemented.
-   [ ] Add account/pairing instructions.
-   [ ] Add screenshots when UI stabilizes.
-   [ ] Add Flow-card reference/troubleshooting.
-   [ ] Resolve publish-level driver image validation requirements.
-   [ ] Update Homey CLI later, outside active debugging.
-   [ ] Final README/App Store/certification work.
