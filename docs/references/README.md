# Design references

The approved designs are the visual source of truth (see `PRODUCT_REQUIREMENTS.md`, Visual direction).
Keep them here, not in `public/`: they are documentation and are not served by the site.

**Status (REVAMP_02, 2026-12-02): V2 is the approved direction.** Its references are in [`v2/`](v2/README.md);
`v2/desktop/overview.png` is authoritative. The V1 images described below are kept unchanged as the record of
the MVP design and are no longer the source of truth.

**Status (BUILD_ORDER_03, 2026-11-25): the overview references are present.**

**The images are not in Git (LOCAL_CHECKPOINT_01).** They stay on the owner's computer, so a fresh clone contains
only this README. Keep a separate backup of them. The same applies to `docs/screenshots/`, and to the source reviews
and ZIP archive in `docs/reviews/`, so links to those files work only on that computer.

## Authoritative

| File                   | Screen                | Size        | Shows                                                                                                                                                                                                                         |
| ---------------------- | --------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `desktop/overview.png` | Overview `/`, desktop | 1536 × 1024 | Emerald-and-charcoal bento: portrait and introduction, four metric tiles, tech stack, experience timeline, large featured Clipboard Security Sanitizer card, two project cards, engineering philosophy, horizontal navigation |
| `mobile/overview.png`  | Overview `/`, mobile  | 852 × 1846  | The same identity: profile and introduction, metrics, experience, featured project, five-tab bottom navigation                                                                                                                |

`desktop/desktop-overview.png` and `mobile/mobile-overview.png` are byte-identical copies of the two files above
(SHA-256 `246c7066…` and `5bc72c81…`). The route-named files are the ones to cite.

## Supplementary (not authoritative)

| File                                                     | Purpose                                                                                                                                         |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `supplementary/engineering-command-center-blueprint.png` | A planning board: thumbnails of later screens, design-token swatches, architecture and estimates. Use it for direction, never as a screen spec. |

## Reading the references

- The people, employers, dates, portraits and numbers in the images are **fictional sample content**. The site
  uses the placeholder convention in `CLAIMS_LEDGER.md` instead. Never copy them into content.
- The product window in the desktop image is an illustration. The site draws an equivalent HTML example with
  synthetic values and a caption, and never presents it as a screenshot.
- "Interactive Demos" and "Try interactive demo" in the image are post-MVP. MVP demonstrations are recordings
  ([ADR 0005](../adr/0005-recorded-demonstrations.md)).

## Adding references

- `desktop/` and `mobile/`: one image per approved screen, named by route (for example `projects.png`).
- `supplementary/`: planning material that is not a screen design.
