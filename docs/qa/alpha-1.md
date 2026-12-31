# First standalone preview · 0.1.0-alpha.1

[Downloads and SHA256SUMS](https://github.com/wotori/Ribbona/releases/tag/v0.1.0-alpha.1) · [Test and package run](https://github.com/wotori/Ribbona/actions/runs/52996359116) · [Source at the tag](https://github.com/wotori/Ribbona/tree/v0.1.0-alpha.1)

## What ran

Each build ran both Rust workspaces, formatting, Clippy, the web build and
10 frontend tests. The packaging script ran the CLI version check and
`demo 06`. All three archives include the desktop application, CLI, a short
guide, the license and third-party notices. Their SHA-256 digests matched
the build logs and uploaded assets.

| Environment | Rust tests passed | Additional coverage |
| --- | ---: | --- |
| Ubuntu 24.04 x64 | 134 | Contracts, fixture checks and 32 matching CLI and desktop snapshots |
| Windows Server 2025 x64 | 132 | Locked Classic preview directories, cancellation and no-replace export |
| macOS 15 arm64 | 134 | 15 Chrome scenarios with local fixtures and a Rust bridge |

Two symlink tests run only on Unix. The Windows suite also exercises
the case where an open directory prevents a move until the preview closes.
A separate destination inside a second Classic archive is rejected on all
three systems.

On an Apple Silicon Mac, the native app opened a copy of a project from
ImageGrid Next with a saved selection, four posters and a note on its canvas.
The downloaded macOS CLI restored a legacy archive, verified 16 objects,
wrote a new archive, restored it, and exported the final selection. Repeating
the export preserved the first delivery. Another copy attempt left an existing
empty folder untouched. The app signature passed local ad hoc verification.

## Canvas timing

The [pan test](../../apps/desktop/e2e/canvas.e2e.ts) uses 512 cards made from
12 synthetic posters. It waits for the thumbnails, then dispatches alternating
wheel events in headless Chrome. It discards 12 frames and measures the next
120 animation frame intervals.

| Environment | Median | 95th percentile | Calls to the Rust bridge during pan |
| --- | ---: | ---: | ---: |
| Local Apple Silicon Mac | 16.7 ms | 16.7 ms | 0 |
| GitHub macOS runner | 66.6 ms | 116.6 ms | 0 |

The test checks that panning avoids per-frame calls. The timing varies
substantially between environments. Repeat with physical input, unique large
images and memory pressure before setting a performance target.

## Open checks

- R02 still needs the 100,000-item navigation and memory exercise.
- R04 still needs clean-system native desktop sessions on Windows and Linux,
  including folder pickers, drag and drop, reopening a project and export.
  The macOS download also needs first-launch testing on a separate machine.
- The [remaining release checks](../../TODO.md) cover recovery, permissions,
  private data and signing. Live providers stayed disabled throughout.
