# P0 foundation audit

Date: 2026-12-17  
Scope: source-level review of the current web, desktop and shared PDF-processing paths.

## Completed in this pass

- Added an encrypted-PDF preflight for the standard PDF trailer `/Encrypt` entry before PDF-lib and PDF.js parsing paths.
- Added regression tests that verify PDF editing and splitting reject an encrypted-trailer fixture with a clear unsupported-password message.
- Added accessible names to the web file picker and page-number input.
- Added FileDock expanded state and category pressed state for assistive technology.
- Made the desktop file picker keyboard activatable with Enter and Space.
- Added a named page-order group in both web and desktop interfaces.
- Added desktop visible keyboard focus and reduced-motion safeguards.
- Confirmed the reviewed Tauri capability file currently declares only `core:default`; no filesystem or shell plugin permission is present in that file.
- Reviewed document processing paths for remote document upload and telemetry. No application document-upload endpoint or document-content telemetry was found in the reviewed source. OCR worker and language resources may still load from a CDN.

## Security limitations and residual risks

- The encryption check recognizes the standard trailer `/Encrypt` entry. It is a defensive preflight, not a complete PDF security parser and not a cryptographic guarantee for every malformed or unusual PDF.
- Password entry, decryption, password removal and encrypted-PDF editing remain unsupported. Access controls are not bypassed.
- The 100 MB per-file, 250 MB batch and 500-page limits reduce resource exposure but do not eliminate browser memory exhaustion, especially on low-memory devices.
- Browser PDF parsers still process untrusted documents. Parser success does not certify a document as safe.
- OCR may fetch worker/language assets remotely. It is not guaranteed to work offline.
- The review did not include a dependency vulnerability scan, penetration test, CSP/external-navigation assessment on a running build, network packet capture or independent security assessment.

## Accessibility limitations and residual checks

- Source-level labels, control states, focus affordances, keyboard activation, page-order buttons, responsive safeguards and reduced-motion handling were reviewed.
- No actual screen reader, keyboard-only end-to-end session, 200%/400% zoom test, color-contrast measurement or physical phone/tablet test was available in this source review.
- A full WCAG 2.2 AA audit remains open until those manual checks are run and findings are resolved.

## Release decision

P0 source-level fixes and regression coverage are implemented. Do not mark the project production-ready or the complete P0 release gate closed until the manual accessibility, independent security, encrypted-document corpus and clean-device checks in `docs/RELEASE_CHECKLIST.md` pass.
