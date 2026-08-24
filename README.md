# VT Video Studio

A professional desktop video editor — original UI, branding, and implementation,
built with **Tauri + React + TypeScript + Tailwind + Zustand**, inspired only by
common video-editor workflows (not any copied CapCut UI, assets, or code).

This is **milestone 1**: the full application foundation/shell, plus a working
project system, media library, preview, and multi-track timeline.

---

## What works right now

| Area | Status |
|---|---|
| **Project system** — new project, name/resolution/fps, 16:9 / 9:16 / 1:1 / custom | ✅ Working |
| **Project save / open** (`.vtproj` JSON file via native dialogs) | ✅ Working |
| **Media library** — import video/image/audio, thumbnails, duration, delete | ✅ Working |
| **Preview** — canvas playback, play/pause/stop, scrub, fit, fullscreen | ✅ Working |
| **Timeline** — 4 tracks (Video/Overlay/Text/Audio), drag-in, move, trim, split, duplicate, delete, snap, zoom, playhead, track mute/lock | ✅ Working |
| **Inspector** — position/scale/rotation/opacity/crop, speed, reverse, volume, mute | ✅ Working |
| **Undo / redo** — full history stack over all timeline edits | ✅ Working |
| Text tool (add/edit/font/outline/shadow/animation) | 🔜 Next milestone (data model already in place) |
| Audio-specific tools (waveform, fade in/out) | 🔜 Next milestone (import/volume/trim/mute already work) |
| Effects, transitions, filters | 🔜 Next milestone |
| **Export** (MP4/H.264, 720p–4K, 24/30/60fps, quality, progress, cancel) | 🔜 Next milestone — FFmpeg contract scaffolded in `engine/ffmpeg/ffmpegService.ts`, not wired to UI yet |

Every "coming soon" area is **visibly labeled as such** in the sidebar/top bar
rather than shipping a button that looks live but silently does nothing.

---

## Architecture

```
src/
  components/         UI only — no business logic
    media/            MediaLibrary, MediaItem (import + drag source)
    preview/          PreviewPanel, PreviewCanvas (rendering), PreviewControls (transport)
    timeline/          Timeline (toolbar+layout), TrackRow, ClipBlock, TimelineRuler
    inspector/         Inspector (selected-clip property editor)
    text/, audio/, export/   Scaffolded, honestly marked "coming soon"
    common/            TopBar, Sidebar, NewProjectModal, Logo, IconButton, PanelSection

  engine/              Video-engine logic — no React, no UI concerns
    ffmpeg/            ffmpegService.ts — export command contract (not wired to UI yet)
    playback/          PlaybackClock.ts — rAF-driven playback clock
    rendering/         compositor.ts — frame compositing math (position/scale/rotation/opacity)
    export/            Scaffolding for the export job queue milestone

  store/               Zustand — state only, no rendering
    projectStore.ts     current project + dirty flag
    mediaStore.ts       imported media library
    timelineStore.ts    tracks, clips, playhead, zoom, selection (calls historyStore on every edit)
    historyStore.ts     generic undo/redo stack factory

  types/               project.ts, media.ts, timeline.ts, effects.ts — the shared contract
                        between store, engine and UI. effects.ts is forward-looking:
                        it defines filter/transition shapes the future Effects panel
                        and render engine will both consume.

  hooks/               useMediaImport.ts (file dialog → probe → thumbnail → store)
                        useProjectFile.ts (save/open .vtproj via Tauri fs + dialog)

  utils/               id.ts, time.ts (timecode formatting), file.ts (media probing helpers)

src-tauri/             Rust backend — window, native file dialogs, filesystem access
```

**Why it's split this way:** `store/` never touches the DOM or canvas;
`engine/` never imports React; `components/` never talks to Tauri directly
(that goes through `hooks/`). This means the render engine and export
pipeline can be unit-tested without a browser, and the UI can be redesigned
without touching playback/export logic.

**How preview playback works:** `PreviewCanvas` keeps one hidden `<video>`
element, points it at whichever clip is active on the Video track at the
current playhead time, and draws its frames onto a `<canvas>` every animation
frame — applying the clip's position/scale/rotation/opacity from the
Inspector. This is the same approach the future multi-layer compositor
(`engine/rendering/compositor.ts`) will extend to overlay/text layers.

**Known limitation this milestone:** preview audio only plays from the
active Video-track clip's own embedded audio; the separate Audio track
doesn't play back yet in preview (it does import/trim/store correctly,
ready for the audio-mixing milestone).

---

## Install & run (development)

**Prerequisites:**
- [Node.js](https://nodejs.org) 18+
- [Rust](https://www.rust-lang.org/tools/install) (stable toolchain)
- Tauri's platform prerequisites — on Windows: [Microsoft C++ Build Tools + WebView2](https://tauri.app/start/prerequisites/) (WebView2 is preinstalled on Windows 10/11)

```bash
cd vt-video-studio
npm install
npm run tauri dev
```

This compiles the Rust shell and opens the app in a native window with hot
reload on the frontend.

> `npm run dev` alone (no `tauri`) also works for iterating on UI in a
> regular browser tab — Tauri-only features (native file dialogs, project
> save/open) won't function there since those need the Rust backend.

## Build the Windows executable

```bash
npm run tauri build
```

Output lands in `src-tauri/target/release/bundle/nsis/` as
`VT Video Studio_0.1.0_x64-setup.exe` — a proper Windows installer
(Start Menu entry, uninstaller, etc).

Build this **on Windows** (or Windows CI) — Tauri cross-compiles poorly
from Linux/macOS to Windows. For CI, `tauri-apps/tauri-action` on
`windows-latest` GitHub Actions runners works well:

```yaml
name: Build Windows
on: workflow_dispatch
jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - uses: dtolnay/rust-action@stable
      - run: npm install
      - run: npm run tauri build
      - uses: actions/upload-artifact@v4
        with:
          name: vt-video-studio-windows
          path: src-tauri/target/release/bundle/nsis/*.exe
```

## Notes on the placeholder icons

`src-tauri/icons/*` contain simple gradient placeholders generated from the
brand palette (teal → violet) so the build config is complete and runnable.
Swap in real app icons (`32x32.png`, `128x128.png`, `128x128@2x.png`,
`icon.ico`) whenever branding is finalized — same filenames, no config
changes needed.

---

## Next milestones (in planned order)

1. **Text tool** — the `text` track, `TimelineClip.text`, and a placeholder
   panel already exist; next is the add/edit UI and drawing text onto the
   preview canvas + eventual export.
2. **Export panel** — wire `engine/ffmpeg/ffmpegService.ts` to a Tauri
   sidecar FFmpeg binary, build the format/resolution/fps/quality UI in
   `components/export/`, stream progress back via Tauri events.
3. **Effects/Transitions/Filters** — `types/effects.ts` already defines the
   contract; needs UI in the sidebar tabs and compositor support.
4. **Audio track playback in preview** — mix the Audio track's own element(s)
   with the Video track during playback, respecting volume/mute/fade.
