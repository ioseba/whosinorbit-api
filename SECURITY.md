# Security Policy

## Supported Versions
Only the latest `main` release of `whosinorbit-api` receives security updates.

## Reporting a Vulnerability
Please report security issues privately by opening a GitHub Security Advisory on this repository or contacting the maintainer via GitHub. Do **not** disclose vulnerabilities in public issues before a fix is released.

## Design Safeguards
- `/v1/photo` enforces a strict hostname allowlist (`ALLOWED_PHOTO_HOSTS`) to prevent SSRF.
- All upstream fetches enforce strict abort timeouts (`<= 6500ms`).
- Zero API keys or secrets are stored in this repository.
