# Plain QR Code

- Keep a single TypeScript QR core (src/qr.ts) shared by static web and Tauri 2.
- The exact textarea text is the payload; no trimming, normalization, URL parsing, network calls, tracking, or persistence. Empty and over-capacity must disable stale output.
- Do not add a backend, third-party CDN, analytics, external QR API, or broad desktop permissions.
- Retain upstream QR generator license and pinned provenance; do not hand-write its algorithm.
- Run npm ci, npm run lint, npm run typecheck, npm test, npm run build, npm run test:e2e. Desktop packaging is verified on Windows runners, not asserted from a Linux build.
- Use synthetic examples only. Don't publish Pages, change repo visibility, create release or tags without the owner's explicit direction. Document unverified physical tests separately.
