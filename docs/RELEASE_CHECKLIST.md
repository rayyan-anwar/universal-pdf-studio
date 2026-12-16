# Release checklist

This checklist is intentionally conservative. A green CI build is not a production release.

## Build and artifact
- [x] Core processor tests and TypeScript typechecks pass in GitHub Actions run #116.
- [x] Web production build passes in run #116.
- [x] Desktop frontend build and Rust unit tests pass in run #116.
- [x] Windows Tauri bundle is uploaded as artifact `universal-pdf-studio-windows-installers`.
- [ ] Download the artifact and inspect its contents on a clean Windows machine.
- [ ] Install, launch, use a representative PDF operation, close and relaunch.
- [ ] Test uninstall and confirm no unexpected user-document copies remain.

## Security and privacy
- [ ] Review Tauri capability permissions, CSP, external navigation and command surface.
- [ ] Verify network activity for normal PDF processing and OCR separately.
- [ ] Review dependency advisories and license obligations.
- [ ] Test malformed, empty, encrypted and large PDFs on supported devices.
- [ ] Confirm failure paths do not leave temporary files or object URLs.
- [ ] Complete a documented privacy/security review.

## Quality and accessibility
- [ ] Complete keyboard-only navigation audit across web and desktop (page ordering now has Up/Down controls).
- [ ] Screen-reader labels, focus order, contrast and zoom checks.
- [ ] Test narrow phone, tablet and desktop layouts.
- [ ] Cross-browser web smoke tests.
- [ ] Record known unsupported formats and processing limits.

## Distribution
- [ ] Decide update and support policy.
- [ ] Configure Windows code signing and verify publisher identity.
- [ ] Build and test macOS packages if macOS distribution is in scope.
- [ ] Publish versioned release notes and checksums from the final release artifacts.
- [ ] Do not call the application signed or production-ready before the relevant checks pass.
