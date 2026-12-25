# PandaCode NB

This is a fork of PandaCode. Credit for the original application goes to aicodeking and the PandaCode contributors. [Original PandaCode repository](https://github.com/aicodeking/pandacode)

## What this fork adds

- **PDF attachments.** Add a PDF through the file picker, drag and drop, or paste when the clipboard supplies the file. The composer extracts selectable text from files up to 64 MiB and adds up to 32 KiB of text per attachment. Scanned PDFs need an OCR or text export.
- **Configurable monospace font.** Use **Settings → General → Monospace font** to change the font used for code, diffs, and other monospace text.
- **Windows browser layout fix.** The embedded browser stays aligned with its pane when the pane moves or resizes.
- **"Approve for me" by default.** New tasks start in the harness's agent-reviewed mode where it has one (Claude Code `review`, Codex `auto`); other harnesses keep Full access. The mode follows the harness when you switch.
- **Window state.** The main window reopens at its last size, position, and maximized state.
- **Windows tray icon.** PandaCode keeps a tray icon on Windows.
- **NB update notices.** Fork builds don't install updates over themselves. Settings → About can tell you when a newer NB build is released. The notice opens the NB releases page, where you download the build.
- **Fork builds and releases.** Windows x64 portable executable, Ubuntu 26.04 x64 Debian package, and a macOS arm64 disk image published as its own release. The Ubuntu workflow checks that the packaged app opens a window under Wayland. [Builds](https://github.com/nhth-mibu/pandacode-nb/actions/workflows/fork-build.yml) · [Releases](https://github.com/nhth-mibu/pandacode-nb/releases)
- **Automatic upstream sync.** A nightly workflow merges upstream `main` and advances `pandacode-nhat` once the merge passes the Windows and Ubuntu builds and the TypeScript and Rust test suites. Publishing requires a manual release run.
