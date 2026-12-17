# Open-source integration plan

This project reuses upstream libraries through package dependencies and native APIs. It does not copy whole applications blindly. Every imported source file, binary, font, OCR model and transitive dependency must be checked separately before redistribution.

## Current integrations

| Component | Current use | Upstream licence | Decision |
|---|---|---|---|
| [pdf-lib](https://github.com/Hopding/pdf-lib) | Browser-side PDF editing and form operations | MIT | Keep; already integrated |
| [PDF.js](https://github.com/mozilla/pdf.js) via `pdfjs-dist` | PDF rendering, previews and page images | Apache-2.0 | Keep; already integrated |
| [Tesseract.js](https://github.com/naptha/tesseract.js) | Image and scanned-PDF OCR | Apache-2.0 | Keep; already integrated |
| [fflate](https://github.com/101arrowz/fflate) | ZIP output packaging | MIT | Keep; already integrated |
| [lopdf](https://github.com/J-F-Liu/lopdf) | Native Rust PDF inspection | MIT | Keep; already integrated |

## Candidates to integrate after a proof of concept

| Project | Licence / scope | Potential value | Decision |
|---|---|---|---|
| [qpdf](https://github.com/qpdf/qpdf) | Apache-2.0 | Structural validation, linearization, encryption and transformations through a native CLI/library | First native-engine candidate. Build a Rust/Tauri proof of concept and package verified binaries per OS before enabling features. Not integrated yet. |
| [Stirling-PDF](https://github.com/Stirling-Tools/Stirling-PDF) | Root MIT licence with explicitly excluded directories governed by separate licences | Feature behaviour, workflow and test-case reference; potentially reusable files only after path-level licence review | Use as a reference. Do not copy editor/engine files until each file's effective licence is verified. |
| [LibreOffice](https://www.libreoffice.org/) | MPL-2.0/LGPL family; distribution and component obligations require review | Office document import/export | Defer: large native runtime and platform packaging cost. Evaluate a separate optional converter later. |

## Deliberately not copied

- [MuPDF](https://github.com/ArtifexSoftware/mupdf): AGPL-3.0 or commercial licensing. Do not include source/binaries until the licence strategy is approved.
- AGPL-licensed complete PDF applications: do not copy code into this project without explicitly choosing and meeting the applicable copyleft obligations.
- Experimental or poorly maintained PDF libraries: no production dependency until output correctness, security, maintenance and licence checks pass.

## Integration rules

1. Prefer a maintained library/API over copying a complete application.
2. Prefer MIT, Apache-2.0 or BSD components when technically suitable; still preserve notices and check patents, bundled assets and transitive dependencies.
3. Do not assume a repository's root licence applies to every subdirectory or bundled binary.
4. Keep the web app lightweight and browser-local. Native engines belong behind the Tauri/Rust boundary.
5. Do not download or execute a system binary silently. Any native helper must be pinned, checksum-verified, licensed, packaged for each supported OS and tested on a clean machine.
6. No feature is marked complete until tests exercise real input/output files and failure cases.
7. This document is an engineering audit, not legal advice or a complete Software Bill of Materials.

## Next integration sequence

1. Prototype qpdf invocation from Rust using a temporary, user-selected PDF and a pinned local executable.
2. Test inspect/check, linearize and encryption/decryption on valid, malformed, encrypted and large fixtures.
3. Verify Windows packaging and macOS/Linux availability, checksums, notices and clean-machine behaviour.
4. Only then expose supported qpdf operations in the desktop UI. Keep web behaviour unchanged unless a browser-compatible implementation is available.
