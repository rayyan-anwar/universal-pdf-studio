# Release checklist

This checklist is intentionally conservative. A green CI build is not a production release.

## Build and artifact
- [x] Core processor tests and TypeScript typechecks pass in GitHub Actions run #190.
- [x] Web production build passes in run #190.
- [x] Desktop frontend build and Rust unit tests pass in run #190.
- [x] Windows Tauri bundle is uploaded as artifact universal-pdf-studio-windows-installers.
- [ ] Commit and review a pnpm lockfile; CI currently installs with --no-frozen-lockfile.
- [ ] Split oversized desktop bundles and profile PDF.js worker loading on low-memory devices.
- [ ] Download the artifact and inspect its contents on a clean Windows machine.
- [ ] Install, launch, use a representative PDF operation, close and relaunch.
- [ ] Test uninstall and confirm no unexpected user-document copies remain.

## Security and privacy
- [x] Production dependency audit reported no known vulnerabilities in run #190; the CI audit is now blocking.
- [x] Source-review current Tauri capability permissions and native command surface (see docs/P0_AUDIT.md).
- [ ] Independently review CSP, external navigation and any future plugin/command additions.
- [ ] Verify network activity for normal PDF processing and OCR separately.
- [ ] Review dependency advisories and license obligations at each release.
- [ ] Test malformed, empty, encrypted and large PDFs on supported devices.
- [ ] Confirm failure paths do not leave temporary files or object URLs.
- [x] Record a source-level privacy/security review and residual risks in docs/P0_AUDIT.md.
- [ ] Complete independent security review and network capture.

## Quality and accessibility
- [ ] Complete manual keyboard-only and screen-reader navigation audit across web and desktop.
- [ ] Screen-reader labels, focus order, contrast and zoom checks.
- [ ] Test narrow phone, tablet and desktop layouts.
- [ ] Cross-browser web smoke tests.
- [ ] Record known unsupported formats and processing limits.

## Distribution
- [ ] Decide update and support policy.
- [ ] Configure Windows code signing and verify publisher identity.
- [ ] Build and test macOS packages if macOS distribution is in scope.
- [ ] Build and test Linux packages.
- [ ] Publish versioned release notes and checksums from the final release artifacts.
- [ ] Do not call the application signed or production-ready before the relevant checks pass.
