# PandaCode NB

This is a fork of PandaCode. Credit for the original application goes to aicodeking and the PandaCode contributors. [Original PandaCode repository](https://github.com/aicodeking/pandacode)

## What this fork adds

- **PDF attachments.** Add a PDF through the file picker, drag and drop, or paste when the clipboard supplies the file. The composer extracts selectable text from files up to 64 MiB and adds up to 32 KiB of text per attachment. Scanned PDFs need an OCR or text export.
- **Configurable monospace font.** Use **Settings → General → Monospace font** to change the font used for code, diffs, and other monospace text.
- **Windows browser layout fix.** The embedded browser stays aligned with its pane when the pane moves or resizes.
- **Fork builds and releases.** Windows x64 portable executable, macOS arm64 disk image, and Ubuntu 26.04 x64 Debian package. The Ubuntu workflow checks that the packaged app opens a window under Wayland. [Builds](https://github.com/nhth-mibu/pandacode-nb/actions/workflows/fork-build.yml) · [Releases](https://github.com/nhth-mibu/pandacode-nb/releases)
- **Automatic upstream sync.** A nightly workflow checks upstream `main` and advances `pandacode-nhat` after a clean merge passes all three platform builds. Publishing requires a manual release run.
