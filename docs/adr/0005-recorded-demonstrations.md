# 0005 — Recorded demonstrations for the MVP

**Status:** Accepted (BUILD_ORDER_01). Implemented in BUILD_ORDER_05 (`/demos`, `DemoMedia`; see CONTRIBUTING.md).

## Decision

MVP demos are recordings: MP4 or WebM by preference, GIF only for short clips. Each has a poster image,
native controls, and captions or a transcript. Recordings load lazily and never autoplay in bulk.
A recording is never presented as an interactive application. Live demos are post-MVP (see `POST_MVP_ROADMAP.md`).

## Consequences

No runtime, WebAssembly or backend is needed. A missing recording renders an honest placeholder state, not a fake player.
