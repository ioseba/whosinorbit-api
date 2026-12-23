# Contributing to WhosInOrbit Open Space API

Thank you for helping make open space data cleaner, faster, and easier to use.

## How to Contribute

1. **Add a new crew/telemetry provider** in `src/providers.js` returning normalized member objects `{ name, country, countryCode, agency, role, station, spacecraft, launchedUtc, wikiUrl, imageUrl }`.
2. **Add tests** in `tests/consensus.test.mjs` covering edge cases (transliteration variants, non-human payloads, discrepancy flags).
3. **Update `INSPIRATIONS.md`** with proper credit, license, and link to any upstream API or dataset you integrate.
4. **Run checks** before opening a PR:
   ```bash
   npm run check && npm test
   ```

## Principles

- Zero mandatory API keys for core public endpoints.
- Strict request timeouts (`<= 6500ms`) and graceful degradation.
- Explicit `source` attribution on every response payload.
- Edge-cache politely so upstream community maintainers are never overloaded.
