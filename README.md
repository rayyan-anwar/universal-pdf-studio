# Universal PDF Studio

A free-first document workspace with two distinct experiences:

- **Web:** a clean, responsive PDF tools workspace. No floating circular launcher.
- **Desktop:** a separate Tauri application featuring the context-aware circular FileDock.

## Product rules

1. The website stays conventional and simple.
2. Circular FileDock is desktop-app exclusive.
3. Dropped files are classified by type, then compatible actions are shown.
4. Web and desktop shells share processing engines and operation metadata.
5. No document is sent to a remote service without explicit user consent.
6. Do not advertise an operation until its implementation and output tests pass.
7. Every implemented feature stays free to use: no paid tier, watermark, forced account or export quota. Prefer local processing and open-source components.

## Roadmap

- P0: monorepo foundation, web shell, desktop shell, file classification.
- P1: PDF parsing, preview, merge, split and page operations.
- P2: compression and conversion.
- P3: editing and security.
- P4: OCR and optional AI.
- P5: batch workflows and advanced tools.
- P6: security, privacy and reliability.
- P7: installers, cross-platform tests and release.

See `docs/ROADMAP.md`, `docs/ARCHITECTURE.md` and `docs/SECURITY.md`.

## Open-source reuse

The project reuses maintained libraries rather than copying complete applications blindly. Direct dependency notices and candidate integration decisions are tracked in [`docs/THIRD_PARTY_NOTICES.md`](docs/THIRD_PARTY_NOTICES.md) and [`docs/OPEN_SOURCE_INTEGRATION.md`](docs/OPEN_SOURCE_INTEGRATION.md). qpdf is the next native-engine proof-of-concept candidate; it is not integrated yet.


## OCR output formats

Scanned PDFs can be OCR-processed to TXT in English or Hindi. English OCR can also rebuild a searchable PDF by rasterizing each source page and placing a low-opacity text layer over it. This does not preserve original vector content and OCR results require review. OCR assets may be downloaded at runtime; offline OCR is not guaranteed.
