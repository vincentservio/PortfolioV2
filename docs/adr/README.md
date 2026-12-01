# Architecture decision records

Each record explains one decision that shapes the codebase: the context, the decision and its consequences.
When a decision changes, add a new numbered file. Do not rewrite old records. Mark a replaced record as superseded.

| ADR                                         | Decision                                                            |
| ------------------------------------------- | ------------------------------------------------------------------- |
| [0001](0001-static-first-rendering.md)      | Static-first rendering with `output: "export"`                      |
| [0002](0002-yaml-driven-content.md)         | YAML for short-form copy and structured data, validated with Zod    |
| [0003](0003-namespaced-scss-tokens.md)      | One namespaced SCSS token file                                      |
| [0004](0004-smart-and-dumb-components.md)   | Route components load data. Presentational components render props. |
| [0005](0005-recorded-demonstrations.md)     | Recorded rather than live demonstrations for the MVP                |
| [0006](0006-project-pinned-node-runtime.md) | Node.js version pinned per project through pnpm                     |
