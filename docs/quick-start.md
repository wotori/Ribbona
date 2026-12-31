# Getting started with Ribbona

Download a matching archive from [Releases](https://github.com/wotori/Ribbona/releases).
Extract the whole archive into a writable location. Compare the archive
digest with SHA256SUMS using `shasum -a 256` on macOS, `sha256sum` on
Linux or `Get-FileHash -Algorithm SHA256` on Windows.

| Build | Desktop | Command line | Requirements |
| --- | --- | --- | --- |
| macOS arm64 | Ribbona.app | `./ribbona` | Apple Silicon |
| Windows x64 | Ribbona.exe | `.\ribbona-cli.exe` | Microsoft Edge WebView2 Runtime |
| Linux x64 | `./ribbona-desktop` | `./ribbona` | Ubuntu 24.04 or compatible system with GTK 3 and WebKitGTK 4.1 |

The Windows CLI, `ribbona-cli.exe`, uses `VCRUNTIME140.dll`.
If it is missing, install the x64 [Microsoft Visual C++ Redistributable](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist?view=msvc-170).

The preview uses the system WebView. Linux downloads are portable application
files for the listed runtime environment. Run `ldd ./ribbona-desktop` on a
trusted build to check missing system libraries. The macOS application has
an ad hoc signature and no notarization. Windows builds lack publisher
signing. Your operating system may block an unsigned preview. You can also
[build from source](../CONTRIBUTING.md).

See the [first alpha test results and outstanding checks](https://github.com/wotori/Ribbona/blob/main/docs/qa/alpha-1.md).

## First session

The interface is in Russian. In the current source, choose **Неаполь, 1944**
to compare a street edit and a portrait edit. Press **F** to hide or restore
the controls, **T** for tools and **?** for the keyboard guide. These controls
and the photography example were added after the first alpha.

In either version choose **Город на плёнке** to compare lines of
an interview or **Тихий порт** to select poster designs. These examples use
temporary state and ship with the application.

| Control | Purpose |
| --- | --- |
| ← and → | Compare items on the current ribbon |
| Shift+↑ or Shift+↓ | Promote or demote an item |
| **Материал**, **Кандидаты**, **Финал** | Material, Candidates, Final |
| **+ Отбор** | Create another independent selection |
| **Холст** | Arrange references and notes for the current selection |
| **Экспорт…** | Review delivery options |

Create a local project with **+ Новый проект** and choose a new folder name.
Start with a few JPEGs or PNGs that you have permission to use. Open
**Холст** and place a photo from the shelf. Wait for **На диске** before
quitting. Choose **Открыть проект…** and select that folder again to resume.
If the recent project check times out, select the folder manually.

You can also try `ribbona demo 06` with the executable for your platform.
This demo uses in-memory examples. For a persistent project see the
[CLI guide](cli.md).

## Limits

- Use copies when testing. Editing an older project can upgrade its database.
- The canvas holds up to 512 objects including notes. Previews have a
  maximum side of 512 pixels. Undo on the canvas is session-local.
- Audio playback and video editing are outside this alpha. Transcript
  excerpts can carry time bounds.
- Generation and provider examples are offline simulations. No payment,
  provider account or service credentials are required.
- A private project may contain sensitive text and original files. See
  [delivery and archive options](export.md) before sharing.

[Desktop guide](desktop.md) · [Report a problem](../SECURITY.md) · [Roadmap](../ROADMAP.md)
