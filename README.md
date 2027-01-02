<div align="center">
  <a href="https://github.com/greencloud7173/readest/releases">
    <img src="./apps/readest-app/src-tauri/icons/icon.png" alt="Readest Logo" width="20%" />
  </a>
  <h1>Readest Fork</h1>
  <br>

**Unofficial community-maintained fork** · Maintainer: `greencloud7173` · [GNU AGPL-3.0](LICENSE)

**Independent Nightly Rolling Release** · [Download from this fork’s GitHub Releases][link-gh-releases]

> **Unofficial fork:** This repository is an independent downstream fork
> maintained by `greencloud7173`, based on
> [`readest/readest`](https://github.com/readest/readest). It is not affiliated
> with, sponsored by, or endorsed by Readest, Bilingify LLC, or the upstream
> maintainers.

[![AGPL Licence][badge-license]](LICENSE)
[![Nightly][badge-release]][link-gh-releases]
[![Last commit][badge-last-commit]][link-gh-commits]

</div>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#planned-features">Planned Features</a> •
  <a href="#screenshots">Screenshots</a> •
  <a href="#downloads">Downloads</a> •
  <a href="#documentation">Documentation</a> •
  <a href="#building-from-source">Building from Source</a> •
  <a href="#fork-notice-and-modifications">Fork Changes</a> •
  <a href="#troubleshooting">Troubleshooting</a> •
  <a href="#support">Support</a> •
  <a href="#license">License</a>
</p>

<div align="center">
  <a href="#downloads">
    <img src="./data/screenshots/landing_all_platforms.png" alt="Readest Banner" width="100%" />
  </a>
</div>

## Features

Upstream [Readest][link-website] is an open-source ebook reader, a modern rewrite of [Foliate](https://github.com/johnfactotum/foliate) built with [Next.js 16](https://github.com/vercel/next.js) and [Tauri v2](https://github.com/tauri-apps/tauri). The screenshots and feature overview describe the upstream project. See [Downloads](#downloads) for the platforms this fork distributes.

| **Feature**                                | **Description**                                                                                                        |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **Multi-Format Support**                   | Support EPUB, PDF, MOBI, KF8 (AZW3), FB2, CBZ, TXT, HTML, MD (Markdown)                                                                      |
| **Scroll/Page View Modes**                 | Switch between scrolling or paginated reading modes.                                                                   |
| **Full-Text Search**                       | Search inside a book or across the current library shelf to find relevant sections.                                    |
| **Annotations and Highlighting**           | Add highlights, bookmarks, and notes to enhance your reading experience and use instant mode for quicker interactions. |
| **Dictionary/Wikipedia Lookup**            | Look up words with built-in sources or import local packs, including Yomitan ZIP/RDICT, from Settings → Custom Dictionaries. |
| **[Parallel Read][link-parallel-read]**    | Read two books or documents simultaneously in a split-screen view.                                                     |
| **Customize Font and Layout**              | Adjust font, layout, theme mode, and theme colors for a personalized experience.                                       |
| **Code Syntax Highlighting**               | Read software manuals with rich coloring of code examples.                                                             |
| **File Association and Open With**         | Quickly open files in Readest in your file browser with one-click.                                                     |
| **Library Management**                     | Organize, sort, and manage your entire ebook library.                                                                  |
| **OPDS/Calibre Integration**               | Integrate OPDS/Calibre to access online libraries and catalogs.                                                        |
| **Web Page Clipping**                      | Open websites, sign in, and clip pages with **From Web Browser**. **From Web Novel** can reuse your browser session to import selected chapters and their images. |
| **Translate with DeepL and Yandex**        | From a single sentence to the entire book—translate instantly.                                                         |
| **Audiobook Support**                      | Extend functionality to play and manage audiobooks.                                                        |
| **Text-to-Speech (TTS) Support**           | Enjoy smooth, multilingual narration—even within a single book.                                                        |
| [**Read-Along Narration**][link-readalong] | Play embedded EPUB 3 Media Overlays with timed highlighting, or pair a reflowable EPUB locally with DRM-free MP3, M4A, or M4B narration. [Storyteller][link-storyteller] remains an option for generating phrase-aligned EPUBs. |
| **Sync across Platforms**                  | Synchronize book files, reading progress, notes, and bookmarks across all supported platforms.                         |
| [**Sync with Koreader**][link-kosync-wiki] | Synchronize reading progress, notes, and bookmarks with [Koreader][link-koreader] devices.                             |
| **Accessibility**                          | Provides full keyboard navigation and support for screen readers such as VoiceOver, TalkBack, NVDA, and Orca.         |
| **Visual & Focus Aids**                    | Reading ruler, paragraph-by-paragraph reading mode, and speed reading features.                                        |

## Planned Features

<div align="right">🛠 Building  |  🔄 Planned</div>

| **Feature**                     | **Description**                                                            | |
| ------------------------------- | -------------------------------------------------------------------------- | ------------ |
| **AI-Powered Summarization**    | Generate summaries of books or chapters using AI for quick insights.       | 🛠           |
| **Advanced Reading Stats**      | Track reading time, pages read, and more for detailed insights.            | 🛠           |
| **Handwriting Annotations**     | Add support for handwriting annotations using a pen on compatible devices. | 🔄           |

Stay tuned for continuous improvements and updates! Contributions and suggestions are always welcome—let's build the ultimate reading experience together. 😊

## Screenshots

![Annotations](./data/screenshots/annotations.png)

![TTS](./data/screenshots/tts_speak_aloud.png)

![DeepL](./data/screenshots/deepl.png)

![Footnote](./data/screenshots/footnote_popover.png)

![Wikipedia](./data/screenshots/wikipedia_vertical.png)

![Theming Dark Mode](./data/screenshots/theming_dark_mode.png)

---

## Downloads

Use the **[latest fork Nightly][link-latest]** or [browse older builds][link-gh-releases].
This is the only release channel. GitHub’s “Latest” label selects the current Nightly for automatic updates.
These rolling builds can contain regressions. Back up your library before installing.

| Fork download | Architectures | Asset |
| --- | --- | --- |
| [Android][link-latest] | ARM64, ARMv7, x86 + x86_64 | `arm64.apk`, `armv7.apk`, or `legacy.apk` (both Intel ABIs) |
| [Windows][link-latest] | x64, ARM64 | `-setup.exe` installer or `-portable.exe` |
| [macOS][link-latest] | Apple Silicon and Intel | `Readest_universal.app.tar.gz`, ad-hoc signed, without Apple notarization |
| [Linux][link-latest] | x86_64, ARM64 | `amd64.AppImage` or `aarch64.AppImage` |
| [E-readers (beta)][link-latest] | ARMv7 (Kindle, Kobo), ARM64 (reMarkable Paper Pro / Move) | [Device packages and installation](apps/readest-lite/README.md#download-beta) |

The fork also packages the KOReader plugin with ARMv7 and ARM64 helpers. Check each
release’s assets for optional tools. This fork distributes no iOS/iPadOS build,
App Store, Google Play or Flathub package. The upstream web app and stores are separate services.

The [Nightly workflow](.github/workflows/nightly.yml) is scheduled daily for 05:30 Beijing time
(21:30 UTC the preceding day) and can be dispatched manually from `main`. The version is
`<apps/readest-app/package.json version>-YYYYMMDDHH` in `Asia/Shanghai`.
Each `fork-nightly-<version>` tag identifies one commit. For another build of the same base
version, dispatch in the next Beijing hour. To resume a failed upload, rerun **publish-release**
on the original run so it can reuse the original signed artifacts. Never move a published tag.

## Documentation

Upstream resources: [website][link-website], [web app][link-web-readest], [Discord][link-discord],
[Reddit][link-reddit] and the official documentation. Their installation and subscription information applies to upstream Readest:

📖 **[https://readest.com/docs][link-docs]**

Contributor references live in the repository: [architecture](./apps/readest-app/docs/architecture.md),
[code layout](./apps/readest-app/docs/code-layout.md), and
[testing](./apps/readest-app/docs/testing.md).

## Building from Source

For a specific binary, use the **`Readest-<version>-source.tar.gz`** attachment on its
[release page][link-gh-releases] when available. It includes the tracked submodule sources,
license notices, lockfiles and build scripts. GitHub’s automatic source archives omit submodules.
For a Git checkout (needed for steps such as `git checkout` during Android setup), substitute
the exact tag from the release:

```sh
git clone --recurse-submodules --branch 'fork-nightly-<version>' https://github.com/greencloud7173/readest.git
```

See [Getting Started](./CONTRIBUTING.md#getting-started) for dependencies and the
[Nightly workflow](.github/workflows/nightly.yml) for version stamping, targets and packaging.
Use your own keys for signed builds. Verify downloads against `SHA256SUMS.txt`.

## Troubleshooting

### 1. Readest Won’t Launch on Windows (Missing Edge WebView2 Runtime)

**Symptom**

- When you double-click readest.exe, nothing happens. No window appears, and Task Manager does not show the process.
- This can affect both the standard installer and the portable version.

**Cause**

- Microsoft Edge WebView2 Runtime is either missing, outdated, or improperly installed on your system. Readest depends on WebView2 to render the interface on Windows.

**How to Fix**

1. Check if WebView2 is installed
   - Open “Add or Remove Programs” (a.k.a. Apps & features) on Windows. Look for “Microsoft Edge WebView2 Runtime.”
2. Install or Update WebView2
   - Download the WebView2 Runtime directly from Microsoft: [link](https://developer.microsoft.com/en-us/microsoft-edge/webview2?form=MA13LH).
   - If you prefer an offline installer, download the offline package and run it as an Administrator.
3. Re-run Readest
   - After installing/updating WebView2, launch readest.exe again.
   - If you still encounter problems, reboot your PC and try again.

**Additional Tips**

- If reinstalling once doesn’t work, uninstall Edge WebView2 completely, then reinstall it with Administrator privileges.
- Verify your Windows installation has the latest updates from Microsoft.

**Still Stuck?**

- See upstream issue [readest/readest#358](https://github.com/readest/readest/issues/358) for further details.

### Linux Fails to Launch on Wayland / Niri

The Linux AppImage uses CEF with an X11 window backend.
Wayland sessions therefore need XWayland. Without a `DISPLAY`, older builds exit
with `Runtime(CreateWindow)` before opening a window.

On Niri, install `xwayland-satellite` 0.7 or later using your distribution's package manager
and restart your Niri session. Niri 25.08 and later can start it on demand and
set `DISPLAY` for applications. See [Niri's XWayland setup instructions](https://niri-wm.github.io/niri/Xwayland.html).

From a terminal in that session, check `printenv DISPLAY`, then launch Readest:

```sh
chmod +x Readest_*.AppImage
./Readest_*.AppImage
```

Setting `DISPLAY` to an arbitrary value
does not start XWayland; use the value provided by your session.
`--ozone-platform=wayland` cannot enable native Wayland support in this runtime,
and WebKitGTK environment variables do not affect CEF.

## Contributors

Contributions are welcome. See the [contributing guidelines](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).
Please direct fork-specific changes to `greencloud7173/readest`. Thanks to the upstream contributors:

<a href="https://github.com/readest/readest/graphs/contributors">
  <p align="left">
    <img width="500" src="https://contrib.rocks/image?repo=readest/readest" alt="A table of avatars from the project's contributors" />
  </p>
</a>

## Support

[Donations to Readest](https://donate.readest.com) support the upstream project. The sponsor below is also listed by upstream.

### Upstream sponsors

<p align="center">
  <a title="Browser testing via TestMu AI" href="https://www.testmuai.com/?utm_medium=sponsor&utm_source=readest" target="_blank">
    <img src="./data/sponsors/testmu-ai-logo.png" style="vertical-align: middle;" width="250" />
  </a>
</p>

## Fork Notice and Modifications

This repository is a modified downstream distribution of
[Readest](https://github.com/readest/readest). The upstream project and its
contributors retain all copyright and attribution rights in the upstream
source code. This fork does not claim authorship or ownership of that upstream
work.

Copyright © 2026–2027 `greencloud7173` covers only the maintainer’s original
fork-specific contributions. Other authors retain copyright in their own changes.
Bilingify LLC and upstream authors retain their original rights. The fork’s changes are
distributed under the same GNU Affero General Public License as the upstream
project. The corresponding source code is available in this repository under
the terms of [LICENSE](LICENSE).

Material changes in this fork include:

- changing the Android application identifier to
  `com.greencloud7173.readest`;
- removing the upstream telemetry controls and disabling product telemetry;
- removing the Nightly channel selector, using Nightly updates by default, and
  directing update checks to `greencloud7173/readest`;
- disabling automatic Vercel web deployment; the Vercel workflow is manual-only;
- adding an Android privacy option for recent-apps snapshots;
- updating the selection magnifier to show live selections and annotation styles; and
- publishing Nightly builds with an independent update-signing key.

**Full Customization / Premium.** This fork removes the client-side Full Customization
purchase check and hides its purchase prompt. This affects features such as third-party
sync (WebDAV, Google Drive, S3), offline TTS caching, Audiobookshelf downloads, nearby
pairing, custom translation and speech providers, and the local Free-plan device check.
Some features still require sign-in, provider credentials or a compatible server.
This is an independent modification without upstream authorization or endorsement.
It grants no Readest Cloud subscription, paid storage, translation or AI credits.
Server-side access checks, quotas and the respective providers’ terms still apply.
Upstream tests that assert premium paywalls, paused third-party sync, or Free-plan
device limits are intentionally omitted from this fork's test suite.

The Readest name, logo, and related project marks belong to their respective
owners. They are used here only to identify the upstream project and this
modified source distribution. No statement in this repository should be read
as an endorsement, certification, or warranty by the upstream project or its
maintainers.

## License

Readest is free software: you can redistribute it and/or modify it under the terms of the [GNU Affero General Public License](https://www.gnu.org/licenses/agpl-3.0.html) as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. See the [LICENSE](LICENSE) file for details.

This modified distribution is provided without warranty to the extent permitted by law.
The [commit history][link-gh-commits] records the changes, authors and dates. See
[Building from Source](#building-from-source) for the source corresponding to a download.
If you run a modified version that users interact with remotely over a network,
prominently offer those users free access to the corresponding source of the version
they are using, including your modifications and build scripts (AGPL section 13).

Third-party works retain their respective licenses. The following list highlights
libraries and frameworks; see also the notices in the source tree and submodules:

- [foliate-js](https://github.com/johnfactotum/foliate-js), which is MIT licensed.
- [zip.js](https://github.com/gildas-lormeau/zip.js), which is licensed under the BSD-3-Clause license.
- [fflate](https://github.com/101arrowz/fflate), which is MIT licensed.
- [PDF.js](https://github.com/mozilla/pdf.js), which is licensed under Apache License 2.0.
- [daisyUI](https://github.com/saadeghi/daisyui), which is MIT licensed.
- [marked](https://github.com/markedjs/marked), which is MIT licensed.
- [next.js](https://github.com/vercel/next.js), which is MIT licensed.
- [react-icons](https://github.com/react-icons/react-icons), which has various open-source licenses.
- [react](https://github.com/facebook/react), which is MIT licensed.
- [tauri](https://github.com/tauri-apps/tauri), which is MIT licensed.

The on-device voices use [NeuTTS](https://github.com/neuphonic/neutts) by Neuphonic.
Voice data is downloaded on request with its license, library notices and recording credits.
Android Nightlies run `scripts/fetch-neutts-android.sh` to include the engine for ARM64
and x86_64, with its [license](https://cdn.readest.com/neutts/2.0.1/LICENSE) and
[third-party notices](https://cdn.readest.com/neutts/2.0.1/THIRD_PARTY_NOTICES.md).
The separate NeuTTS Open License 1.1 includes commercial-use conditions. Review those
terms before redistributing the engine or using it commercially. They do not change
the AGPL grant for Readest. Android builds that omit the fetch step do not offer these voices.

The following fonts are utilized in this software, either bundled within the application or provided through web fonts:

[Bitter](https://fonts.google.com/specimen/Bitter), [Fira Code](https://fonts.google.com/specimen/Fira+Code), [Inter](https://fonts.google.com/specimen/Inter), [Literata](https://fonts.google.com/specimen/Literata), [Merriweather](https://fonts.google.com/specimen/Merriweather), [Noto Sans](https://fonts.google.com/specimen/Noto+Sans), [Roboto](https://fonts.google.com/specimen/Roboto), [LXGW WenKai](https://github.com/lxgw/LxgwWenKai), [MiSans](https://hyperos.mi.com/font/en/), [Source Han](https://github.com/adobe-fonts/source-han-sans/), [WenQuanYi Micro Hei](http://wenq.org/wqy2/)

We would also like to thank the [Web Chinese Fonts Plan](https://chinese-font.netlify.app) for offering open-source tools that enable the use of Chinese fonts on the web.

---

<div align="center" style="color: gray;">Happy reading with Readest!</div>

[badge-license]: https://img.shields.io/badge/license-AGPL--3.0-teal
[badge-release]: https://img.shields.io/github/v/release/greencloud7173/readest?sort=date&label=nightly
[badge-last-commit]: https://img.shields.io/github/last-commit/greencloud7173/readest?color=blue
[link-website]: https://readest.com
[link-web-readest]: https://web.readest.com
[link-docs]: https://readest.com/docs
[link-gh-releases]: https://github.com/greencloud7173/readest/releases
[link-latest]: https://github.com/greencloud7173/readest/releases/latest
[link-gh-commits]: https://github.com/greencloud7173/readest/commits/main
[link-discord]: https://discord.gg/gntyVNk3BJ
[link-parallel-read]: https://readest.com/#parallel-read
[link-koreader]: https://github.com/koreader/koreader
[link-kosync-wiki]: https://github.com/readest/readest/wiki/Sync-with-Koreader-devices
[link-readalong]: ./apps/readest-app/docs/read-along-narration.md
[link-storyteller]: https://storyteller-platform.dev/
[link-reddit]: https://reddit.com/r/readest/
