import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function createNextConfig(phase: string): NextConfig {
  const isDevelopmentServer = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    // Static-first: `next build` writes a fully static site to `out/`.
    // See docs/adr/0001-static-first-rendering.md for the restrictions this implies.
    output: "export",

    // `next dev` would otherwise write an AGENTS.md into the repository on every
    // run. AI assistant rules for this project live in .cursor/rules/.
    agentRules: false,

    // Route files named page.dev.tsx (the component preview at /preview) exist
    // only on the development server, so they never reach the static export.
    pageExtensions: isDevelopmentServer ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
  };
}
