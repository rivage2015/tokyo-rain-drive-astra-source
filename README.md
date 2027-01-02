# TOKYO RAIN DRIVE / 東京雨景

**12 Days of Astra — contest edition, build 88 (2027-01-02 JST)**  
A chill taxi ride through rainy Tokyo. Built by Rivage (Takashi Fukutomi) through iterative dialogue with ChatGPT and Codex, including Astra 6.3.

- **[Play the complete game for free](https://tokyo-rain-astra.rivage2015.chatgpt.site/)** — desktop and mobile.
- **[Production transcript / original prompts](https://github.com/rivage2015/tokyo-rain-drive-development-log/blob/main/PROMPTS.md)** — 1,886 retained entries from the real iterative development process, with private material removed.
- **[Development log and methodology](https://github.com/rivage2015/tokyo-rain-drive-development-log)**
- **[30-second trailer on X](https://x.com/rivage2015/status/2138313214471577717)**

I lived in Tokyo for 25 years. I wanted people around the world to experience the rainy-night Tokyo I remember: city lights reflected in the streets, the quiet sound of rain, and a taxi ride ending in a jazz bar. Four routes (three sightseeing courses and the free-driving VIRTUAL C1 circuit), Japanese narration and multilingual subtitles (31 languages, 48 regional options), separate PC/mobile presentation profiles. The title, journey and return to rain form a circular experience.

## Inspect the source

This repository contains the original browser-game implementation (HTML, CSS, native JavaScript ES modules), including game state, renderer, driving physics, route logic, UI, and localization for the desktop and mobile builds. The complete playable release is linked above; no login or local setup is required.

This is a **source-code release**, not a standalone packaged game. Standalone sound recordings, image assets, third-party geographic datasets, compiled geographic/model resources and the vendored Three.js runtime are not redistributed here. See [ASSET_MANIFEST.md](ASSET_MANIFEST.md) for the dependencies and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for provenance. A locally running copy requires obtaining the omitted dependencies and materials under their respective terms. The actual hosted contest entry retains them.

### Source map

- [Main application](dist/tokyo-main.js) — title, route selection, controls, vehicle switching and app loop.
- [Driving physics](dist/tokyo-drive.js), [road graph](dist/tokyo-net.js), [lane logic](dist/taxi-lane.js), [city traffic](dist/city-traffic.js).
- [WebGL renderer](dist/tokyo-webgl.js), [software renderer](dist/tokyo-soft.js) — city, rain, camera.
- [Shibuya/C1](dist/shibuya/) — routes, sports transmission, city geometry.
- [Custom FoKus model](dist/fokus/liora-v3.js) — Liora 1.6 contest model.
- [Pedestrian path](dist/pedestrian-path.js) — continuous sidewalk verification and median exclusion.
- [Localization](dist/tour-locales.js), [subtitles](dist/tour-subtitles.js).
- [Desktop build](dist/pc/), [mobile build](dist/tokyo.html).
- [Full credits/data sources](dist/tokyo-data.html).

## Development tools

ChatGPT and Codex (iterative natural-language development), JavaScript ES modules, HTML/CSS, Three.js/WebGL, Web Audio, Node.js, Git and GitHub. VOICEVOX was used for Japanese narration; see credits. This is derived from the actual contest build 65, plus the build 66 pronunciation-only hotfix for Toyoko Line (東横線). Build 67 adds a FoKus instrument-panel menu button for both profiles, with no changes to driving physics or audio. Build 68 highlights the Tokyo Tower & Shiba course with a localized FoKus sports-car callout and an image rendered from the approved in-game model. Build 69 adds a matching taxi thumbnail and retains the localized recommended badge for Tokyo Night Tour. Build 70 completes the three matching course cards with an actual in-game expressway rendering and localized Shibuya callout. Build 71 adds an inline, multilingual play guide and visible real-world speed-limit reminder to the course picker, including controller navigation. Build 72 replaces capability summaries with localized button-by-button action paths, using the real menu and control illustrations. Build 73 highlights the menu after five minutes of active taxi expressway gameplay and promotes the Liora switch with the existing car illustration; traffic fades visually over 1.6 seconds with collisions disabled immediately. Build 74 fixes the localized guide label shadowing that blocked the course picker, and isolates the optional guide so a guide error cannot prevent departure. All three routes were started from the regular course picker in both profiles. Build 75 enlarges the minimap dismiss icon from 18 to 24 CSS pixels and its tap area from 36 to 44, retaining its lower-left position. Build 76 shortens the scheduled Shibuya taxi approach in game-only Hurry mode, keeping the original path, corner braking, traffic checks and signals. In the repeated controller simulation the entrance was reached in 160.9 s rather than 206.4 s; the relaxed profile is unchanged. Build 77 introduces a new sixteen-part Japanese VOICEVOX narration about modern Shibuya, with all 33 locale text packs (31 languages / 48 regional selections). The narrative is timed to fit the regular expressway approach. The voice recordings remain available only in the playable game, not redistributed here. Build 78 adds an illustrative Shibuya ETC entrance and Shibakoen exit ramp/gantry, matching the entrance height and the exit lane position, grade and heading. The simulation retains normal approach timing and preserves view and rolling state across the render-world transitions. These structures are simplified game geometry, not a surveyed reproduction; the underlying scene still switches.

Build 85 adds the fourth VIRTUAL C1 free-driving course, a direct rolling start in the approved FoKus Liora with no traffic, selectable chase-camera distance, 70% minimap, improved wet-road lighting and new portrait/landscape title art. The taxi title retains its original composition in a higher-resolution asset. The virtual road loop is an artistic simulation, not a surveyed reproduction. Two-lap controller simulation and desktop/mobile profile UI checks were performed; no time trial or ranking. See [design lock](design/LIORA_TITLE_REAR_V8.json) and [simulation test](test-c1.mjs). On real roads obey traffic laws and speed limits.

Build 86 defaults VIRTUAL C1 to driving/engine and rain sounds with background music off. The original composition “ZONE — 雨の残響” (warm trance, 138 BPM) can be enabled in the in-game menu; its volume is independent from the sightseeing score, which is unchanged. Adaptive resolution updates now precede drawing in the same animation frame, avoiding a cleared framebuffer after rendering. PC and mobile frame-order and music-control tests passed; the creator confirmed the reported flicker was no longer observed on iPhone. The original track's synthesis code and design metadata are in [audio-design](audio-design/); the recording is part of the playable game, not redistributed separately.\n\nBuild 87 keeps the VIRTUAL C1 autopilot centered in the left lane instead of following a racing line. Both device profiles passed two-lap tests and smooth manual-to-auto steering recovery; other courses, car model, visual and audio assets are unchanged. See [left-lane test](test-c1-left-lane.mjs).

Build 88 places Resume driving and Return to Title together at the top of the menu, keeping both reachable while scrolling in all four courses. It preserves the highway invitation and the menu during vehicle boarding/arrival. Desktop and mobile portrait route checks and a mobile landscape C1 check passed in the browser; physical-device validation remains separate. No vehicle, road, audio or physics assets were changed. See [menu navigation test](test-menu-nav.mjs).

## License and credits

The creator's original **game software code** is MIT-licensed; see [LICENSE](LICENSE). Third-party libraries, map data, artwork, music, voice recordings and other assets have independent rights; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). No blanket MIT grant is made for those materials. Third-party files are not redistributed in this repository. The original private development repository and account data are not part of this release.

## 日本語

「雨の東京を、どこまでも。」雨の夜の東京を、タクシーで旅するブラウザゲームです。応募版のオリジナルソフトウェアをMITライセンスで公開します。制作ログは上記リンクから閲覧できます。音楽・音声を含む完成版は公開プレイURLからお楽しみください。
