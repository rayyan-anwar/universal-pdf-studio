# Third-party notices

This register covers direct runtime dependencies declared in the current workspace manifests. It is not a complete Software Bill of Materials; transitive npm/Cargo dependencies, fonts, OCR language data, worker files and platform binaries still require release-time scanning.

| Dependency | Used by | Upstream licence | Upstream source |
|---|---|---|---|
| `pdf-lib` | `packages/pdf-core` | MIT | https://github.com/Hopding/pdf-lib |
| `pdfjs-dist` (PDF.js) | `packages/pdf-core` | Apache-2.0 | https://github.com/mozilla/pdf.js |
| `tesseract.js` | `packages/pdf-core` | Apache-2.0 | https://github.com/naptha/tesseract.js |
| `fflate` | `packages/pdf-core` | MIT | https://github.com/101arrowz/fflate |
| `lopdf` | `apps/desktop/src-tauri` | MIT | https://github.com/J-F-Liu/lopdf |
| `tauri` / `tauri-build` | Desktop shell | MIT OR Apache-2.0 (verify exact resolved versions at release) | https://github.com/tauri-apps/tauri |
| `serde` | Rust command serialization | MIT OR Apache-2.0 (verify exact resolved version at release) | https://github.com/serde-rs/serde |

## Distribution requirements

- Include the complete MIT and Apache-2.0 licence texts and required copyright/NOTICE material for every dependency actually shipped.
- Preserve upstream notices when bundling worker scripts, language models, fonts or native binaries.
- Generate and review an SBOM for the exact release lockfiles and packaged artifacts. This file is only the initial direct-dependency register.
- Re-check each dependency's effective licence at the resolved version; repository default-branch licence pages can change over time.
