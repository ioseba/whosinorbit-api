# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-12-23
### Added
- Multi-source consensus crew reconciliation engine (`src/consensus.js`) with confidence scoring (`0–1`), discrepancy detection, Unicode normalization, and non-human payload filtering.
- Modular zero-key upstream providers (`src/providers.js`): Corquaid, Launch Library 2, Open Notify, Wikipedia REST, WhereTheISS.at, CelesTrak GP, NOAA SWPC (object & legacy array schema support), and NASA/JPL CNEOS Close Approaches.
- Allowlisted Edge-cached portrait proxy (`/v1/photo`, 30-day cache) eliminating Wikimedia `429` errors.
- One-call unified snapshot (`/v1/snapshot`), OpenAPI 3.1 spec (`/openapi.json`), AI-agent Markdown feed (`/v1/llms.txt`), interactive dark docs (`/docs`), and live SVG badge (`/v1/badge.svg`).
- Curated reference catalog (`src/catalog.js`): active orbital stations, 14 global spaceports, and 12 flagship space machines.
- Custom SVG hero banner & architecture diagram, GitHub Actions CI, issue/PR templates, `INSPIRATIONS.md`, `CONTRIBUTING.md`, `SECURITY.md`, and `CODE_OF_CONDUCT.md`.
