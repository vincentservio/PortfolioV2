# Post-MVP roadmap

These ideas are documented so they are not lost. **None are implemented, and no dependencies are installed for them.**
None of them may delay the MVP. Each needs its own approval, and an ADR when it changes the architecture.

| Idea                                            | Notes and constraints                                                                                                             |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Rust and WebAssembly feasibility spike          | Measure bundle size and load cost first. Must not affect pages that do not use it.                                                |
| Live clipboard sanitizer demo                   | Must never read or send real clipboard contents beyond the page. Synthetic examples only.                                         |
| Running existing project engines in the browser | Depends on the WebAssembly spike.                                                                                                 |
| Interactive architecture explorer               | Must keep a static, accessible fallback diagram.                                                                                  |
| Terminal-inspired engineering playground        | Optional page only. Never a replacement for normal navigation.                                                                    |
| Advanced command palette                        | Keyboard accessible. A shortcut only, never the only way to navigate.                                                             |
| Live GitHub metrics                             | Static export means the data is fetched at build time. Never expose tokens.                                                       |
| Automated engineering evidence collection       | Would feed `CLAIMS_LEDGER.md` evidence links.                                                                                     |
| Immersive 3D architecture visualization         | Would need Three.js (currently prohibited). Reduced-motion and low-power fallbacks required.                                      |
| Live ResponseLab demo                           | Needs hosting beyond a static site. Synthetic credentials only.                                                                   |
| Live AI Resume Workspace demo                   | Would need an AI service (currently prohibited) and a privacy review.                                                             |
| Optional light mode                             | Generate CSS custom properties from `_vars.scss`. Never create a second palette ([ADR 0003](adr/0003-namespaced-scss-tokens.md)). |
