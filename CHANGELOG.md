# Changelog

## 0.8.0

- add condition to skip changelog check for dependabot pull requests
- gui: Tracks of a custom model can be reordered with drag and drop [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/356](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/356)
- Upgrade to cyclone 2.6.6 and reduce cyclone modifications [https://github.com/toniebox-reverse-engineering/teddycloud/pull/559](https://github.com/toniebox-reverse-engineering/teddycloud/pull/559)
- gui: Fixed opening a subfolder in the library's image view switching back to the audio view and failing to load the folder [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/370](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/370)
- gui: A 401 passed on from the cloud (e.g. by a TonieCard background download) no longer switches the UI to the login page; only the web login's own answer does [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/357](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/357)
- gui: Fixed settings listeners: removing a listener had no effect, and id listeners were added to the general listeners again on every render [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/365](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/365)
- gui: Fixed missing pictures of official Tonies in the TeddyStudio PDF [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/369](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/369)
- gui: Fixed the ESP32 flasher's wrong-chip message showing placeholders instead of the chip types [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/367](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/367)
- Box version (hardware) is now persisted in the overlay config and returned by /api/getBoxes [https://github.com/toniebox-reverse-engineering/teddycloud/issues/561](https://github.com/toniebox-reverse-engineering/teddycloud/issues/561) [https://github.com/toniebox-reverse-engineering/teddycloud/pull/566](https://github.com/toniebox-reverse-engineering/teddycloud/pull/566)
- gui: Box version on the box card and in box setup now uses the persisted box version, so it stays known after a server restart [https://github.com/toniebox-reverse-engineering/teddycloud/issues/561](https://github.com/toniebox-reverse-engineering/teddycloud/issues/561)
- Fixed a corrupted TAF in the library being kept when the same content was cached from the cloud again [https://github.com/toniebox-reverse-engineering/teddycloud/issues/338](https://github.com/toniebox-reverse-engineering/teddycloud/issues/338)
- Added `corrupt` and `redownloadUrl` to the tag index, a forced cloud download (`force=true`) and a full TAF check on demand (`getTagInfo?validate=true`) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/338](https://github.com/toniebox-reverse-engineering/teddycloud/issues/338)
- gui: Show corrupted TAF files on the Tonie card, check a TAF on demand and redownload it from the cloud in the Tonie information [https://github.com/toniebox-reverse-engineering/teddycloud/issues/338](https://github.com/toniebox-reverse-engineering/teddycloud/issues/338)
- gui: Custom firmware (CFW): the build of a CFW box on its box card and the CFW settings in the settings pages; nothing of it while CFW support is off (`cfw.enabled`) or the server has none [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: settings of a tag (figure profile) in the Tonie edit dialog [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: event tags in the Tonie edit dialog, without a source; settings with fixed values are shown as dropdowns [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: box settings in the settings dialog of a CFW box, and the controls of the CFW explained below the box list [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: remote control and status of a box from its box card [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: "Box Update" page: upload images and deliver them per box or channel (release, beta, alpha), the original firmware for the return of an ESP32 box, and a guide for the first installation [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: release packages and setup pages on the "Box Update" page [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: download of releases from GitHub on the "Box Update" page [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: battery voltage, charge and running time left of a box on its box card [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: event tag actions and texts for the idle power-off times of a box [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: CFW: why and when a build counts as rolled back, on the "Box Update" page [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: The browser encoder keeps the end of the audio, and files shorter than 60 ms are no longer empty [https://github.com/toniebox-reverse-engineering/teddycloud/pull/638](https://github.com/toniebox-reverse-engineering/teddycloud/pull/638)
- gui: ESP32 box setup: "Reset Box" now asks before writing and asks again for a backup of another box (MAC in the file name); a loaded file has to pass the patch step, a cancelled file dialog no longer leaves the page busy, and the chosen baud rate is used [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/359](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/359)
- gui: CFW: set up a CC3200 box in the browser over Web Serial (backup, certificates, CA, bootloader, SD card content) for the custom firmware or for the original firmware with the HackieboxNG patches, or only the SD card content as a zip [https://github.com/toniebox-reverse-engineering/teddycloud/issues/437](https://github.com/toniebox-reverse-engineering/teddycloud/issues/437)
- gui: CFW: the ESP32 flasher can write the custom firmware beside the original firmware, so the box starts it right after flashing [https://github.com/toniebox-reverse-engineering/teddycloud/issues/620](https://github.com/toniebox-reverse-engineering/teddycloud/issues/620)
- gui: Server-side encoding uploads the original files instead of decoding them in the browser first, so large files no longer crash the page on iOS [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/196](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/196) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/384](https://github.com/toniebox-reverse-engineering/teddycloud/issues/384)

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.7.1...tc_v0.8.0](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.7.1...tc_v0.8.0)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.7.1...tcw_v0.8.0](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.7.1...tcw_v0.8.0)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-8-0/4376](https://forum.revvox.de/t/release-notes-0-8-0/4376)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.8.0](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.8.0)

## 0.7.1

- Added "listened" status tracking for library files, incl. auto-mark on sync (opt-out) [https://github.com/toniebox-reverse-engineering/teddycloud/pull/467](https://github.com/toniebox-reverse-engineering/teddycloud/pull/467)
- Added total audio length (`lengthSeconds`) to the TAF info of the file index and the tag index [https://github.com/toniebox-reverse-engineering/teddycloud/pull/537](https://github.com/toniebox-reverse-engineering/teddycloud/pull/537)
- Fixed WARN log spam (incl. leaked session token) for every web UI request when login is enabled [https://github.com/toniebox-reverse-engineering/teddycloud/issues/485](https://github.com/toniebox-reverse-engineering/teddycloud/issues/485)
- Improved web radio / streaming reliability and performance, including continued playback of growing stream files and avoiding unnecessary encoder starts [https://github.com/toniebox-reverse-engineering/teddycloud/pull/478](https://github.com/toniebox-reverse-engineering/teddycloud/pull/478) [https://github.com/toniebox-reverse-engineering/teddycloud/pull/479](https://github.com/toniebox-reverse-engineering/teddycloud/pull/479)
- Fixed CC3235 boxes being incorrectly detected as Toniebox 2 instead of Toniebox 1
- Improved box authentication and TLS/certificate handling, including fixes for authentication state reuse, TLS session handling and per-box certificate uploads [https://github.com/toniebox-reverse-engineering/teddycloud/pull/477](https://github.com/toniebox-reverse-engineering/teddycloud/pull/477)
- Added extensive security and robustness hardening across HTTP/API handling, file operations, uploads, TAF processing, RTNL, ESP32 firmware/NVS parsing and network handling, including fixes for path traversal, command injection, secret exposure, malformed-input crashes/hangs and memory-safety issues
- Server-side downloads now reject private/non-public network addresses by default to prevent SSRF; core.allowPrivateFetch can be enabled to explicitly allow internal sources such as a NAS
- Improved compatibility with real CC3200 and ESP32 Toniebox behavior based on captured traffic, including TLS, claim handling, cloud responses, content downloads and RTNL communication
- Improved runtime stability during settings/configuration reloads and reduced memory usage in settings lookup and audio encoding
- Improved HTTP and SSE reliability, including request parsing, range handling, locking and response initialization
- Fixed Docker startup when the configured PUID/PGID already belongs to an existing account in the base image
- Greatly expanded automated backend testing and CI, including isolated test environments, C and pytest test suites, simulated Tonieboxes with hardware-specific profiles, a fake Boxine cloud and additional security regression tests [https://github.com/toniebox-reverse-engineering/teddycloud/pull/461](https://github.com/toniebox-reverse-engineering/teddycloud/pull/461)
- Added and expanded architecture, settings, streaming and development documentation
- gui: Download TAF tracks as separate .ogg files (ZIP when more than one track is selected) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/169](https://github.com/toniebox-reverse-engineering/teddycloud/issues/169)
- gui: Box setup can create a port patch for CC3200 boxes (altPort.custom.json) and patch the port of ESP32 boxes, e.g. for a proxy that routes boxes by port
- gui: Certificate check per box (issued by TeddyCloud / pinned / other certificate) on the box card and in the certificates dialog [https://github.com/toniebox-reverse-engineering/teddycloud/issues/85](https://github.com/toniebox-reverse-engineering/teddycloud/issues/85)
- gui: Optional web UI login with multiple users (all full UI rights) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/85](https://github.com/toniebox-reverse-engineering/teddycloud/issues/85)
- gui: Rate-limit web login after repeated failures
- gui: Fixed auto-redirect from base URL to web UI returning "Login required" when web login is enabled [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/333](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/333)
- gui: fixed missing images in library [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/320](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/320)
- gui: Added Polish (pl) language support [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/325](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/325)
- gui: Added "assign to Tonie" action directly from the library file browser [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/240](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/240)
- gui: Refactored language functionality to simplify adding and maintaining additional languages. New languages can now be added without requiring code changes. Simply translate an existing language file, save it as [languagecode].json (e.g. en.json) in the public/translations folder, and rebuild the frontend. The new language will then be detected and made available automatically.
- gui: added Italian language
- gui: updated packages to latest version
- gui maintenance: Added optional same-origin dev proxy (`VITE_APP_TEDDYCLOUD_DEV_PROXY=true`), so images and audio load in the dev setup with web login enabled; optional client certificate (`TEDDYCLOUD_DEV_CLIENT_P12`) for the dev proxy, local https certificates now live in the git-ignored `certs/` folder [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/342](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/342)
- gui: replaced deprecated andt list with antd listy
- gui: added missing language entries
- gui: The web UI can now be served under an arbitrary URL prefix determined at runtime (e.g. Home Assistant ingress or a reverse proxy sub-path) without rewriting the built files [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/326](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/326)
- gui: Opening the Tonie edit modal and the Custom Model Editor no longer scans the whole library. "Set model from audio" uses the model resolved by the backend, "Set audio from model" and the custom audio path ("locate in library") only search the library on click, the help dialog describes the model actions [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/332](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/332)
- gui: Added "listened" toggle for library files and "assign next episode" action on Tonie cards [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/317](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/317)
- gui: Overworked "assign next episode", moved it into the edit dialog, added prev episode variant, excluded audioid named files.
- gui: Documented running the web UI under a URL prefix, simplified the prefix handling and added unit tests (`npm test`) [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/331](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/331)
- gui: Refactored WebAuthApi to use TeddycloudApi (and allow again local dev setup with remote teddycloud instance)
- gui: Removed link to the sunseted legacy admin GUI [https://github.com/toniebox-reverse-engineering/teddycloud/issues/489](https://github.com/toniebox-reverse-engineering/teddycloud/issues/489)
- gui: Improved API request handling so authenticated requests consistently use the central TeddyCloud API configuration, including FormData uploads and protected file downloads
- gui: Improved web authentication error handling so backend/network failures are no longer treated as disabled authentication
- gui: Fixed "save on navigate" in the custom model editor (save was racing with the navigation and failed with a bogus duplicate-model error); the option is available again [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/323](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/323)
- gui: Fixed custom Tonie track filtering when `sourceInfo.tracks` is empty but `tonieInfo.tracks` contains track data
- gui: Fixed sibling episode assignment for library-root files and improved handling of failed directory requests
- gui: Expanded automated test coverage for authentication, API requests and core Tonie/library logic
- gui: Added support for the optional `hideInNav` property in plugin `plugin.json` files to prevent plugins from being shown in the navigation
- gui: Added pagination in plugin list
- gui: Fixed web login edge cases: the login page now appears when login gets enabled while the UI is open, and logging out while TeddyCloud is unreachable no longer leaves the logged-in view on screen
- gui: Failed file downloads in the library and the Tonie information dialog now show an error notification instead of failing silently
- gui: A failed upload in the browser-side (WASM) audio encoder no longer additionally raises an uncaught promise rejection after showing the error notification
- gui: Connected the "edit metadata" action of TAF files in the file browser with the Custom Model Editor, incl. track rows from the TAF header with their duration and a hint when a custom model overrides an original tonie [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/341](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/341)
- gui: Track names in the Custom Model Editor keep their position, unnamed tracks in between are no longer dropped
- gui: Box setup can create a port patch for CC3200 boxes (altPort.custom.json) and patch the port of ESP32 boxes, e.g. for a proxy that routes boxes by port (not possible for CC3235 boxes and the Toniebox 2)
- gui: Show a loading spinner and prevent repeated clicks while a TonieCard background download is in progress
- gui: Fixed TAF track downloads in the TonieInformationModal to use the correct linked/source TAF for Content and Tonies views, including uncached Tonies, and keep track selections across re-renders, screen size changes and audio player updates
- gui: TeddyStudio: Reworked label printing to generate a browser-independent PDF instead of relying on CSS print layouts, including PDF preview and download functionality [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/286](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/286)
- gui: Adapted outdated hint to new release candidate tags

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.7.0...tc_v0.7.1](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.7.0...tc_v0.7.1)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.7.0...tcw_v0.7.1](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.7.0...tcw_v0.7.1)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-7-1/4299](https://forum.revvox.de/t/release-notes-0-7-1/4299)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.7.1](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.7.1)

## 0.7.0

- First TB2 support (not for daily use! Search for beta testers open: [https://t.me/toniebox_reverse_engineering/74847](https://t.me/toniebox_reverse_engineering/74847))
- Added custom tonies API
- Enhanced condition for valid tonieInfo check
- Added contribution.md [https://github.com/toniebox-reverse-engineering/teddycloud/issues/59](https://github.com/toniebox-reverse-engineering/teddycloud/issues/59)
- Fixed broken web radio streaming in alpine version [https://github.com/toniebox-reverse-engineering/teddycloud/issues/160](https://github.com/toniebox-reverse-engineering/teddycloud/issues/160)
- Added api to extend and fetch custom models entries in tonies.custom.json [https://github.com/toniebox-reverse-engineering/teddycloud/issues/176](https://github.com/toniebox-reverse-engineering/teddycloud/issues/176) & [https://github.com/toniebox-reverse-engineering/teddycloud/issues/178](https://github.com/toniebox-reverse-engineering/teddycloud/issues/178)
- Fixed bug unremoved cache on deinit [https://github.com/toniebox-reverse-engineering/teddycloud/issues/304](https://github.com/toniebox-reverse-engineering/teddycloud/issues/304)
- Increased max length of path/filename to 255 [https://github.com/toniebox-reverse-engineering/teddycloud/issues/374](https://github.com/toniebox-reverse-engineering/teddycloud/issues/374)
- Support running teddycloud as non-root in Docker (PUID/PGID env vars) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/441](https://github.com/toniebox-reverse-engineering/teddycloud/issues/441)
- Fixed Runtime error during loading settings [https://github.com/toniebox-reverse-engineering/teddycloud/issues/447](https://github.com/toniebox-reverse-engineering/teddycloud/issues/447)
- Fixed docker-entrypoint: in-place restart loop never triggers (set -e + exit-code -2 vs 254) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/448](https://github.com/toniebox-reverse-engineering/teddycloud/issues/448)
- Fixed bug config file loader bypasses the min/max bounds enforced by the settings setters [https://github.com/toniebox-reverse-engineering/teddycloud/issues/451](https://github.com/toniebox-reverse-engineering/teddycloud/issues/451)
- gui: Updated packages
- gui: Removed legacy ESP32 flasher
- gui: Fixed decimal input on ios [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/289](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/289)
- gui: TeddyStudio: Added Image Bottom/Left margin [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/284](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/284)
- gui: TeddyStudio: Added font selection for label text [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/299](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/299)
- gui: TeddyStudio: Added bulk-add tonies modal [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/300](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/300)
- gui: Added Custom-Model-Editor to create and edit custom models
- gui: Added custom image management to library
- gui: Added selection for custom and original images for TeddyStudio and Custom-Model-Editor
- gui: Added option in tonie edit modal to set audio from model in case they differ
- gui: Fixed double episode content in TeddyStudio [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/296](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/296)
- gui: Added formatting (internal)
- gui: Fixed some display issues in TeddyStudio labels
- gui: Fixed bug deleting only marked notifications
- gui: Added ESP32-C3 UART Gateway to cc3200 Box flashing guide [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/292](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/292)
- gui: Add mobile version of bulk-add tonies model [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/305](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/305)
- gui: Fixed bug in browser side taf encoding [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/281](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/281)
- gui: Fixed bug malformed library post request [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/171](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/171)
- gui: Added noopener noreferrer to external links [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/308](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/308)
- gui: Added tonies.custom.json snippet modal for getting skeleton of tonies.custom.json for all or selected tafs in current folder
- gui: Fixed broken load Flashfile and resetBox path in esp32 flashing

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.8...tc_v0.7.0](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.8...tc_v0.7.0)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.8...tcw_v0.7.0](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.8...tcw_v0.7.0)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-7-0/3363](https://forum.revvox.de/t/release-notes-0-7-0/3363)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.7.0](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.7.0)

## 0.6.8

- added tls support in mqtt
- prepared support of TB2 (added new v3 tonies APIs)
- improved MQTT functionality [https://github.com/toniebox-reverse-engineering/teddycloud/pull/427](https://github.com/toniebox-reverse-engineering/teddycloud/pull/427)
- gui: Audio encoder support literal and natural sorting [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/276](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/276)
- gui: TAP editor: fixed file order (follows select order) and added drag and drop reorder functionality [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/277](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/277)
- gui: removed switch enable rtnl on rtnl page, is now autoenabled
- gui: Added find all unused TAF Search in Library [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/279](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/279)
- gui: Prepared support for TB2
- gui: Added TeddyStudio image scale factor [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/284](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/284)
- gui: Fixed box identification by mac (tb2 was wrongly shown as cc3200/cc3235) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/287](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/287)

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.7...tc_v0.7.0](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.7...tc_v0.7.0)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.7...tcw_v0.7.0](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.7...tcw_v0.7.0)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-7-0/3235](https://forum.revvox.de/t/release-notes-0-7-0/3235)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.7.0](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.7.0)

## 0.6.7

- gui: fixed bug in TeddyStudio if running TeddyCloud in insecure context
- gui: added standalone flag to plugin.json (standalone set to true --> plugin is opened in standalone mode in a new tab) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/272](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/272)
- planned: removal of old esp32 flasher

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.6...tc_v0.6.7](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.6...tc_v0.6.7)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.6...tcw_v0.6.7](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.6...tcw_v0.6.7)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-7/3043](https://forum.revvox.de/t/release-notes-0-6-7/3043)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.7](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.7)

## 0.6.6

- gui: Added search field in audio player
- gui: Only show tags once in Audioplayer
- gui: Use new backend generic request API for macvendor.com requests [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/161](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/161)
- gui: footer not fixed anymore, only in case of open audio player (avoid iOS Display bug)
- gui: display hint if a new version is available (working in develop and release branch) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/260](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/260)
- gui: TeddyStudio: Added possibility to show series on image label, added possibility for custom settings per labelset
- gui: Revvox Flasher: Integrated new overworked and even more reliable version of revvox esp32 flasher, added more checks on file upload.
- gui: Revvox Flasher: Is the new default flasher, legacy flasher will be removed in next version. You can switch to legacy flasher through settings and disabling frontend.use_revvox_flasher (expert level setting)
- gui: Select source preselects the currently set path in the filebrowser according the selected source
- gui: Added warning flashing on users own risk.
- gui: Added logging output on flashing page.
- gui: Finalized TAP Editor functionality, but backend still in an early pre release stage.

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.5...tc_v0.6.6](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.5...tc_v0.6.6)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.5...tcw_v0.6.6](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.5...tcw_v0.6.6)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-6/2980](https://forum.revvox.de/t/release-notes-0-6-6/2980)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.6](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.6)

## 0.6.5

- Stabilization backend
- Fixed error activating RTNL when using TeddyCloud behind a reverse proxy [https://github.com/toniebox-reverse-engineering/teddycloud/issues/291](https://github.com/toniebox-reverse-engineering/teddycloud/issues/291)
- Fixed error failed to read incomplete http response header [https://github.com/toniebox-reverse-engineering/teddycloud/issues/326](https://github.com/toniebox-reverse-engineering/teddycloud/issues/326)
- Added TeddyCloud plugin APIs and new volume plugins fur custom Teddycloud plugins [https://github.com/toniebox-reverse-engineering/teddycloud/issues/342](https://github.com/toniebox-reverse-engineering/teddycloud/issues/342)
- Added Setting frontend.check_cc3200_cfw [https://github.com/toniebox-reverse-engineering/teddycloud/issues/358](https://github.com/toniebox-reverse-engineering/teddycloud/issues/358)
- Fixed possible TeddyCloud CA Certificate bug [https://github.com/toniebox-reverse-engineering/teddycloud/issues/230](https://github.com/toniebox-reverse-engineering/teddycloud/issues/230)
- Added new API for TAF file upload
- Fixed Bug updated Source from Tonies not loaded to box (Adventstonies) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/391](https://github.com/toniebox-reverse-engineering/teddycloud/issues/391)
- Fixed Bug: Cloud cache: \*.taf.json and empty Folder in library with cloud_overwrite [https://github.com/toniebox-reverse-engineering/teddycloud/issues/343](https://github.com/toniebox-reverse-engineering/teddycloud/issues/343)
- Fixed Bug: Problem with downloading new content to a Creative-Tonie in the Tonie app [https://github.com/toniebox-reverse-engineering/teddycloud/issues/350](https://github.com/toniebox-reverse-engineering/teddycloud/issues/350)
- gui: Changed Radio Browser API Url, try to get a working url from all servers list
- gui: Added tonieboxes tab to homepage, user can now choose if he want to see his tonies or tonieboxes. Setting is stored locally.
- gui: Added more country flags and languages to tonies list (filter + flags on Toniecard) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/217](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/217)
- gui: Added tooltip to disabled play-icon on toniecard with hint what to do [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/216](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/216)
- gui: Improved hint when starting Flashing guides regards latest firmware and factory reset of patched Toniebox [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/208](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/208)
- gui: Improved UART hint in Flash guides, check for installed driver
- gui: Added altUrl-Patches in CC3200 Flash guide [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/215](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/215)
- gui: Added TeddyStudio for creating Traveltonie coin printsheet, based on [https://github.com/Raspfarbend/teddystudio](https://github.com/Raspfarbend/teddystudio) by Raspfarbend [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/210](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/210)
- gui: Added AudioPlayer support for iOS >= 18.4! Apple finally added ogg/opus support! But: No Volume support in AudioPlayer possible and still not working in non-local context in library (tonie overview works fine) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/144](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/144)
- gui: WIP Added support of new TeddyCloud Plugin feature (Backend implementation incomplete, upload of new plugins not yet supported) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/342](https://github.com/toniebox-reverse-engineering/teddycloud/issues/342)
- gui: Fixed bug in media playback position on lock screen [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/166](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/166)
- gui: Fixed bug in browser and directory tree select with & in path [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/225](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/225)
- gui: Fixed bug playing files with + in name [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/239](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/239)
- gui: Fixed bug with download icon and disabled Boxine/Toniecloud [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/223](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/223)
- gui: Set allowed files filter in audio encoder drop down [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/222](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/222)
- gui: Do not check for CC3200 CFW if setting is not enabled [https://github.com/toniebox-reverse-engineering/teddycloud/issues/358](https://github.com/toniebox-reverse-engineering/teddycloud/issues/358)
- gui: Added backup hint in esp32 flashing process
- gui: Some help modal to tonies overview with explanation of all action items
- gui: Reduced number of API calls
- gui: Overworked ux of the move, rename and delete modals
- gui: Added Matrix style
- gui: Tonies overview: search keyword is now also used to filter tonies by source
- gui: Tonies overview: Cards can be marked and exported as CSV [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/235](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/235)
- gui: Tonies overview: Added action menu to marked tonies cards (cloud - no cloud, live - not live, hide)
- gui: Stop auto scroll to top on page change when user manually scrolls
- gui: Show user entered model in tonies card header and information model if it's not found in tonies.(custom.)json
- gui: Added PluginTemplate download, thanks to b1u3n4z9u1 for preparing that template!
- gui: Added Teddy Audio Player Page [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/201](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/201)
- gui: Page breadcrumbs are now links
- gui: Added Custom filter option (expert!) in tonies list [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/243](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/243)
- gui: Added Warning hint on taf header modal [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/247](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/247)
- gui: Added possibility to store tonies overview filter settings locally
- gui: Added GUI Settings & Locally Stored Values page with export and import functionality.
- gui: Updated PWA manifest with additional icons and metadata (favicon, Apple Touch, SVG). Improved support for installation as a standalone Progressive Web App.
- gui: Added browser side audio encoding
- gui: Check chip type and flash size in ESP32 Flashing, abort process if values not meet the expectations. [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/253](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/253)
- gui: Added Attribution page
- gui: Added Support request form
- gui: Added new ESP32 Flasher (can be activated in settings by enabling new setting: frontend.use_revvox_flasher) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/260](https://github.com/toniebox-reverse-engineering/teddycloud/issues/260)
- gui: Enriched Stats page
- gui maintenance: Massive refactoring of nearly everything
- gui maintenance: Updated antD to version 6
- gui maintenance: Removed deprecations
- gui maintenance: Updated all used packages to latest versions

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.4...tc_v0.6.5](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.4...tc_v0.6.5)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.4...tcw_v0.6.5](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.4...tcw_v0.6.5)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-5/1561](https://forum.revvox.de/t/release-notes-0-6-5/1561)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.5](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.5)

---

## 0.6.4

- Stabilization backend
- Seperate postData parser and increase size
- Added settings for tap / track_pos hash checking
- Extended esp32 flash api, added hostname_old [https://github.com/toniebox-reverse-engineering/teddycloud/issues/270](https://github.com/toniebox-reverse-engineering/teddycloud/issues/270)
- Add field2/field6 of the toniebox settings with unknown functionality
- Always set Toniebox settings, if cloud not enabled or had error
- Save used domains sent via rtnl
- Implemented tbs_tag_removed for CC3200 + ESP32 (new mqtt event, more details: [https://github.com/toniebox-reverse-engineering/teddycloud/pull/309](https://github.com/toniebox-reverse-engineering/teddycloud/pull/309))
- Disable keep-alive for boxine upstream [https://github.com/toniebox-reverse-engineering/teddycloud/issues/310](https://github.com/toniebox-reverse-engineering/teddycloud/issues/310)
- Added hide flag to dirs [https://github.com/toniebox-reverse-engineering/teddycloud/issues/234](https://github.com/toniebox-reverse-engineering/teddycloud/issues/234)
- gui: added track count to taf header viewer [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/203](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/203)
- gui: changed taf header viewer to show information using yaml, not json [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/204](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/204)
- gui: fixed typos and missing explanation in CC3200 flash guide [https://github.com/toniebox-reverse-engineering/teddycloud/issues/285](https://github.com/toniebox-reverse-engineering/teddycloud/issues/285) & [https://github.com/toniebox-reverse-engineering/teddycloud/issues/286](https://github.com/toniebox-reverse-engineering/teddycloud/issues/286)
- gui: show number of selected entries / total files in library/content view [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/199](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/199)
- gui: hide baudrate selection if not necessary [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/195](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/195)
- gui: added support previous set hostname in esp32 flash process [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/189](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/189)
- gui: added download possibility to taf files as \*.ogg file within Tonie/tag Information modal and filebrowser [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/207](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/207)
- gui: Some refactoring

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.3...tc_v0.6.4](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.3...tc_v0.6.4)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.3...tcw_v0.6.4](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.3...tcw_v0.6.4)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-4/1422](https://forum.revvox.de/t/release-notes-0-6-4/1422)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.4](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.4)

---

## 0.6.3

- Stabilization backend
- Fixed some memory leaks
- Added Hide Information in filesV2 Api [https://github.com/toniebox-reverse-engineering/teddycloud/issues/234](https://github.com/toniebox-reverse-engineering/teddycloud/issues/234)
- Added retain option last will in MQTT [https://github.com/toniebox-reverse-engineering/teddycloud/issues/251](https://github.com/toniebox-reverse-engineering/teddycloud/issues/251)
- Support image caching for tonieboxes images (using setting tonie_json.cache_images) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/220](https://github.com/toniebox-reverse-engineering/teddycloud/issues/220)
- Provide c2.der symlink
- Added custom_img volume for storing custom images - adapt your docker-compose.yaml according [https://github.com/toniebox-reverse-engineering/teddycloud/blob/master/docker/docker-compose.yaml](https://github.com/toniebox-reverse-engineering/teddycloud/blob/master/docker/docker-compose.yaml)
- Don't disable MQTT on an error [https://github.com/toniebox-reverse-engineering/teddycloud/issues/263](https://github.com/toniebox-reverse-engineering/teddycloud/issues/263)
- Added some more debug information on readTrackPosition
- Added TAF checks (new setting core.full_taf_validation)
- Added experimental new ESP32 flasher "revvox_flasher", currently unused
- Extended fileIndexV2 Api with taf valid flag
- Added contrib/verify-tc-certificates.sh for certificate verification
- gui: Added version overview page
- gui: Added spinning wheel to lists, should also fix [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/129](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/129)
- gui: Extended cc3235 guide based on [https://github.com/toniebox-reverse-engineering/teddycloud/issues/232,](https://github.com/toniebox-reverse-engineering/teddycloud/issues/232,) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/230](https://github.com/toniebox-reverse-engineering/teddycloud/issues/230) and [https://github.com/toniebox-reverse-engineering/teddycloud/issues/229](https://github.com/toniebox-reverse-engineering/teddycloud/issues/229)
- gui: Extended audioplayer, fixed bugs, show info of currently played content (in case of taf), added play icon to each track in tonieinfomodal (only if tracks and trackseconds have the same number of elements), on click plays the chapter directly
- gui: Edit Tonie/Tag: Overworked rollback and empty field functionality [https://github.com/toniebox-reverse-engineering/teddycloud/issues/235](https://github.com/toniebox-reverse-engineering/teddycloud/issues/235)
- gui: Edit Tonie/Tag: Fixed some bugs
- gui: Set Cursor to Default on Filebrowser directory row
- gui: Show disabled Cloud in Boxine status badge [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/164](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/164)
- gui: Recheck cloud status on certain changes (cloud.enabled, uploaded certs, autoextracted certs in esp32 flashing process) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/167](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/167)
- gui: Added notification system, own page. Migrated messages to notification (except settingspages) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/165](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/165)
- gui: Fixed bug deleting Toniebox [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/174](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/174)
- gui: Mark hidden Tonies/Tags in content view
- gui: Only allow \*.der files to be uploaded on certificate upload
- gui: Added Download buttons/link to download TeddyCloud CA Certificate [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/177](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/177)
- gui: Overworked filebrowsers directory visualization and multi select action buttons [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/162](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/162)
- gui: Overworked settings forms: Instead of autosaving and manual save of strings, there is a new save button to store the changed settings [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/23](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/23)
- gui: Box flashing section: Added links to the great newbie guides in the forum thanks to marco79cgn, chuckf and Wurst420!
- gui: Added Certificate upload to box flashing
- gui: Completed CC3200 Flashing guide [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/130](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/130)
- gui: Added selection of baudrate in ESP32 flash process [https://github.com/toniebox-reverse-engineering/teddycloud/issues/101,](https://github.com/toniebox-reverse-engineering/teddycloud/issues/101,) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/258](https://github.com/toniebox-reverse-engineering/teddycloud/issues/258)
- gui: Overworked mobile menu layout: section menus now part of the drawer and not shown always on each page, use + icon in mobile to expand menu
- gui: Added How to Create a Good Support Request page
- gui: Added reset shortcut in esp32 flashing process [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/190](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/190)
- gui: Prepared esp32 flashing with previously set TeddyCloud hostname instead of original one [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/189](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/189)
- gui: Some refactoring

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.2...tc_v0.6.3](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.2...tc_v0.6.3)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.2...tcw_v0.6.3](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.2...tcw_v0.6.3)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-3/812](https://forum.revvox.de/t/release-notes-0-6-3/812)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.3](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.3)

---

## 0.6.2

- Stabilization backend
- Provide TrackSeconds for Frontend [https://github.com/toniebox-reverse-engineering/teddycloud/issues/187](https://github.com/toniebox-reverse-engineering/teddycloud/issues/187)
- Fixed bug no update of model in content.json if empty [https://github.com/toniebox-reverse-engineering/teddycloud/issues/215](https://github.com/toniebox-reverse-engineering/teddycloud/issues/215)
- Added web_version.json for consistency checks, including new setting frontend.ignore_web_version_mismatch
- Added frontend setting frontend.confirm_audioplayer_close
- Fixed some bugs
- gui: Next button in audio player now jumps according tracks of taf
- gui: Show error if something went wrong while encoding new taf (Audio Encoder)
- gui: Added translation overview page in community contribution section
- gui: Improved Audio Encoder, leave selected target folder till reload of page, if only one file is added, take filename as preset for taf filename [https://github.com/toniebox-reverse-engineering/teddycloud/issues/223](https://github.com/toniebox-reverse-engineering/teddycloud/issues/223)
- gui: Fixed filterbug in FileBrowser Component (List + Select) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/224](https://github.com/toniebox-reverse-engineering/teddycloud/issues/224)
- gui: Show warning if web_version of gui does not match expected web_version from backend
- gui: Show warning if ogg/opus (taf) is not supported by browser
- gui: Integrated frontend.confirm_audioplayer_close
- gui: Improved Code Snippet Element, show line numbers and added copy functionality
- gui: Added Box setup overview page
- gui: Added Box version identification page [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/145](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/145)
- gui: Added Open Toniebox guide page [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/146](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/146)
- gui: Extended CC3200 Firmware flash section, added custom alt Url Patch generation. [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/126](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/126)
- gui: Extended CC3200 Firmware flash section, extended Applying Patches step
- gui: Extended CC3235 Firmware flash section, same version as wiki, but additional images flash chip
- gui: Added ESP32 Firmware flash legacy section, same version as wiki
- gui: some refactoring

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.1...tc_v0.6.2](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.1...tc_v0.6.2)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.1...tcw_v0.6.2](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.1...tcw_v0.6.2)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-2/773](https://forum.revvox.de/t/release-notes-0-6-2/773)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.2](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.2)

---

## 0.6.1

- Stabilization backend
- Changed default for setting cloud.prioCustomContent to false
- Disabled prioCustomContent if lower audio id is allowed
- Added reload tonies(.custom).json api [https://github.com/toniebox-reverse-engineering/teddycloud/issues/177](https://github.com/toniebox-reverse-engineering/teddycloud/issues/177)
- Added moveFile api [https://github.com/toniebox-reverse-engineering/teddycloud/issues/198](https://github.com/toniebox-reverse-engineering/teddycloud/issues/198)
- Added server side taf file encoding
- Support TAF files in taps and server side taf file encoding
- Added API to extract certificates [https://github.com/toniebox-reverse-engineering/teddycloud/issues/103](https://github.com/toniebox-reverse-engineering/teddycloud/issues/103)
- Initial cert generation generates now a 4096bit long cert [https://github.com/toniebox-reverse-engineering/teddycloud/issues/138](https://github.com/toniebox-reverse-engineering/teddycloud/issues/138)
- Extended settings api
- Fixed bug updating empty model information if entry was added in tonies.json [https://github.com/toniebox-reverse-engineering/teddycloud/issues/215](https://github.com/toniebox-reverse-engineering/teddycloud/issues/215)
- Fixed some bugs
- gui: Fixed bug storing source with html special chars
- gui: Fixed bug saving model and source of a tonie/tag at once
- gui: Fixed display bug sourceInfo with unknown content
- gui: Integrated new reload tonies.json api
- gui: Added Moving and renaming of files in library and content
- gui: Fixing security weaknesses
- gui: Added file upload to library
- gui: If setting "Category frontend: Split content / model" is disabled, don't show the source info in Tonies list and details modal
- gui: Added encoding functionality in library
- gui: Allow playing all encodable files in teddyCloud
- gui: ESP32 flash process - integrated remaining manual steps. Certificate extraction is now also automated
- gui: Fixed bug tonieboxes if tonieboxes.custom.json was empty or not available [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/133](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/133)
- gui: Added Spanish language - feel free to improve translations as current translation is completely done by ChatGPT.

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.0...tc_v0.6.1](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.6.0...tc_v0.6.1)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.0...tcw_v0.6.1](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.6.0...tcw_v0.6.1)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-1/701](https://forum.revvox.de/t/release-notes-0-6-1/701)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.1](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.1)

---

## 0.6.0

- Stabilization backend
- store last played time of last played tag
- extend getTagIndex API, provide language in tonieInfos
- PoC Toniebox api access (explicitly allow access to teddy cloud api on tonebox level)
- Added enable/disable new Tonieboxes: prohibit registration of new tonieboxes if not enabled
- Added removal of overlays (= removal of Tonieboxes from TeddyCloud)
- add hide tonie/tag functionality (hide using new /web gui, present to box to unhide)
- fixed locking bug, reworked locking.
- fixed bug not storing cloud auth in some circumstances
- fixed bug not storing source in json file: [https://github.com/toniebox-reverse-engineering/teddycloud/issues/165](https://github.com/toniebox-reverse-engineering/teddycloud/issues/165)
- added limit to tempfile creation for radiostreams, default: 240mb (~6h) (configurable if expert mode is activated) [https://github.com/toniebox-reverse-engineering/teddycloud/issues/180](https://github.com/toniebox-reverse-engineering/teddycloud/issues/180)
- added possibility to set WiFi Credentials on ESP32 Firmware patching
- introduced second HTTPS port for WebFrontend only, which allows using https for webfrontend (Default: 8443)
- tonie images from boxine can now be cached locally (PoC)
- new /web gui is now default web gui: [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/47](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/47)
- new /web gui: enhanced Toniecard, added search for Radiostream in Edit Modal
- new /web gui: Tonies - Content section - added Migrate Content to Lib button on TAF files
- new /web gui: added RTNL Log Page: [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/48](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/48)
- new /web gui: added show Json File when double click on json file (File browser view)
- new /web gui: added show TAP File when double click on tap file (File browser view)
- new /web gui: added show TAF Header (including AudioID + Hash) when double click on a taf file (File browser view)
- new /web gui: show date time of last played tag (toniecard + toniboxcard)
- new /web gui: added Tonie Audio Playlist page (WIP - Implementation not yet finished), rearranged menu entries tonies section: [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/52](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/52)
- new /web gui: added delete feature in content, library and audio playlist page
- new /web gui: improved changelog page, parse links and open links in new tab; completed contributors page: [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/27](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/27)
- new /web gui: added language flag to tonies card if it's not the same as the most owned language ones, added language filter
- new /web gui: deletion of tonieboxes
- new /web gui: info if add new boxes is enabled on homepage and tonieboxes page
- new /web gui: enable/disable API access for toniebox added on tonieboxes page
- new /web gui: add hide tonie/tag in tonies list (in info modal)
- new /web gui: PoC Tonies Custom Json Editor (WiP, not working, but you get the json part to copy into the tonies.custom.json)
- new /web gui: PoC Tonie Audio Playlist Editor (WiP, not working, but you get the json to copy and save as a TAP file)
- new /web gui: allow TAP files to be selected on Edit Tag Modal
- new /web gui: new 404 page
- new /web gui: hidden feature Tonie meeting. Search for it!
- new /web gui: added link to Toniebox if the box is version cc3200, an ip is available and cfw is installed: [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/28](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/28)
- new /web gui: hide audioplayer if no source is set, when clicking on play icon of a tonie/taf/... the player is shown: [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/40](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/40)
- new /web gui: added minimize/maximize audioplayer [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/40](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/40)
- new /web gui: show Tonie on tonie article search
- new /web gui: improved audioplayer, added volume control to custom one, hide doubled audioplayer
- new /web gui: added French translation. Feel free to check if chatGPT is a good translator. If something is wrong, give us a shout at telegram!
- new /weg gui: overworked filebrowser to be responsive
- new /web gui: overworked tonie information modal, now also available in file browser (library + content)
- new /web gui: added Create Directory functionality in file browser
- new /web gui: added better breadcrumb to filebrowser (clickable for easy directory switching) [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/78](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/78)
- new /web gui: set nocloud to true if source of a tag is changed [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/77](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/77)
- new /web gui: show image and information from set source if different from model [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/80](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/80)
- new /web gui: tonie overview: filter now also considers information from set source
- new /web gui: fixed bugs after updating tonies in tonies overview
- new /web gui: added FAQ page in community section
- new /web gui: support web streams in audioplayer
- new /web gui: improved filebrowser, added filter field and made buttons sticky
- new /web gui: integrated ESP32 Firmware Flashing [https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/46](https://github.com/toniebox-reverse-engineering/teddycloud_web/issues/46)
- new /web gui: integrated setting of WiFi credentials in ESP32 Firmware Flashing
- new /web gui: show hint on ESP32 Firmware Flashing page if browser does not support WebSerial
- new /web gui: allow multiselection in file browser for file deletion
- new /web gui: limit audio encoder to 99 files (as Toniebox only supports 99 chapters)
- new /web gui: fixed image fetch loop when playing a tonie
- new /web gui: fixed poor audio quality in some case when using audio encoder
- new /web gui: migrated gui from create-react-app to vite
- new /web gui: fixed some bugs and minor refactoring

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.5.2...tc_v0.6.0](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.5.2...tc_v0.6.0)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.5.2...tcw_v0.6.0](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.5.2...tcw_v0.6.0)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-6-0/468](https://forum.revvox.de/t/release-notes-0-6-0/468)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.0](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.6.0)

---

## 0.5.2

- Stabilization backend
- Several fixes and changes regards backend crashes and emptied config files when changing any tonie setting
- Fix for random directories in library (and everywhere)
- Fixed bug storing last played tonie per box
- Fixed bug clearing text settings (like paths or flex tonie)
- API for searching models is now case insensitive
- Save IP of Toniebox as prepartion for linking CFW Tonieboxes
- Introduced Settings level - 1: Basic, 2: Detail, 3: Expert (1 Default - if you are missing settings, increase level!)
- new /web gui: enhanced Tonies Card, added editable content source
- new /web gui: enhanced Toniebox Card, improved UX
- new /web gui: Dark theme (Last used Theme stored in localStorage in Browser)
- new /web gui: Show All (Hide Pagination on Tonies List, stored in localStorage in Browser)
- new /web gui: Support of overlayed content folder. More details can be found here: [https://forum.revvox.de/t/teddycloud-supporting-multiple-tonieboxes/451/1](https://forum.revvox.de/t/teddycloud-supporting-multiple-tonieboxes/451/1)
- new /web gui: Text inputs in Settings must be saved explicitly. (only Textinputs, other types are still autosaved.) Expect changes in future releases.
- new /web gui: fixed various state bugs
- new /web gui: show last online date of offline tonieboxes
- new /web gui: Messages on successful setting updates
- new /web gui: some refactoring

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.5.1...tc_v0.5.2](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.5.1...tc_v0.5.2)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.5.1...tcw_v0.5.2](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.5.1...tcw_v0.5.2)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-5-2/450](https://forum.revvox.de/t/release-notes-0-5-2/450)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.5.2](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.5.2)

---

## 0.5.1

- Stabilization Backend (added locks to prevent crashes, removed memory leaks)
- Creating dirs when uploading certificates to a not yet existing path
- Moving Tafs from Content to Library on click (not yet available in (new?) frontend)
- new /web gui: Pagination + Filtering on Tonies List ( Paging Tonies · Issue #24 · toniebox-reverse-engineering/teddycloud_web · GitHub 2 )
- new /web gui: Extend Box Management: Certificate upload now box specific possible, overworked certificate upload ( Certificate upload box related · Issue #26 · toniebox-reverse-engineering/teddycloud_web · GitHub )
- new /web gui: Show last played Tonie on Box Management, link to prefiltered Tonieslist, added marking of the Last played Tonies on each box in Tonieslist ( Make use of internal.last_ruid · Issue #30 · toniebox-reverse-engineering/teddycloud_web · GitHub 1 )
- new /web gui: adapted cursor on cards to default as cards not really clickable ( TonieCard Cursor · Issue #25 · toniebox-reverse-engineering/teddycloud_web · GitHub )
- new /web gui: fixed navigation item marking
- new /web gui: updated box models, added pseudomodels of the official tonies covers (sleepy bear, sheep and rabbit). They are now placed in a json in the config folder. Custom tonieboxes are now also possible. Add your customised one in tonieboxes.custom.json and choose it in the box mgmt.
- new /web gui: added community section (WIP) ( Add Changelog and contribution page · Issue #27 · toniebox-reverse-engineering/teddycloud_web · GitHub 1 )
- new /web gui: fixed warnings

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.5.0...tc_v0.5.1](https://github.com/toniebox-reverse-engineering/teddycloud/compare/tc_v0.5.0...tc_v0.5.1)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.5.0...tcw_v0.5.1](https://github.com/toniebox-reverse-engineering/teddycloud_web/compare/tcw_v0.5.0...tcw_v0.5.1)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-5-1/447](https://forum.revvox.de/t/release-notes-0-5-1/447)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.5.1](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.5.1)

---

## 0.5.0

- security mitigations on public instances as it‘s definitely not recommended to host teddycloud in public accessible for all
- prepared authentication for frontend (backend adaptions)
- linked new /web gui on teddycloud administration gui
- overworked header, reordered menu items, new icons, better readable status in new /web gui
- fixed modals (still some display problems on small devices like mobiles exists)
- added audio encoder to new /web gui, you are now able to select files and encode them to a taf
- This lets you bring your own content easily on an existing tonie.
- added toniebox management to new /web gui, improved backend functions for that
- only at least once connected boxes are listed, model must be set manually
- enriched homepage in new /web gui with 5 randomly selected tonies of yours
- adapt tonie card list to different cover image sizes in new /web gui (all cards within one row have now the same height)
- added no cloud and live icon (Toggle to enable/disable) on tonie card in new /web gui
- fixed several bugs

### Commits

- [https://github.com/toniebox-reverse-engineering/teddycloud/pull/154](https://github.com/toniebox-reverse-engineering/teddycloud/pull/154)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/8](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/8)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/9](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/9)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/19](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/19)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/21](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/21)
- [https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/22](https://github.com/toniebox-reverse-engineering/teddycloud_web/pull/22)

### Discussion

- [https://forum.revvox.de/t/release-notes-0-5-0/444](https://forum.revvox.de/t/release-notes-0-5-0/444)

### GitHub Release

- [https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.5.0](https://github.com/toniebox-reverse-engineering/teddycloud/releases/tag/tc_v0.5.0)

---

## 0.4.5 and older

- A lot more. See Github for details!
