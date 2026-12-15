# Security baseline

- Treat extension, filename and MIME as untrusted hints.
- Validate file signatures and parser compatibility before processing.
- Apply file-size and page-count limits.
- Never execute embedded scripts or macros.
- Do not upload documents without explicit user consent.
- Keep temporary files short-lived and clean them up.
- Redaction must remove underlying content, not just cover it visually.
- Password operations must be limited to documents the user is authorized to modify.
- Keep API keys and secrets out of frontend bundles and source control.