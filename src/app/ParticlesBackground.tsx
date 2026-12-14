"use client";

import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { Particles, ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useSyncExternalStore } from "react";

import styles from "./ParticlesBackground.module.scss";

// tsParticles draws on a canvas, so it cannot read the SCSS tokens. This is
// $cyan from src/styles/_vars.scss; change both together.
const PARTICLE_COLOR = "#2be9e8";

// The slim bundle covers circles, links, grab and push. The provider requires
// this callback to stay the same for the life of the app, so it lives at module level.
async function loadParticlePlugins(engine: Engine) {
  await loadSlim(engine);
}

const OPTIONS: ISourceOptions = {
  // The wrapper below positions the canvas; the library's own full-screen mode is off.
  fullScreen: { enable: false },
  background: { color: "transparent" },
  detectRetina: true,
  fpsLimit: 60,
  particles: {
    // About 150 particles on a 1920 × 1080 window, scaled to the window's area.
    number: { value: 150, density: { enable: true } },
    paint: { color: { value: PARTICLE_COLOR } },
    shape: { type: "circle" },
    opacity: { value: 0.6 },
    size: { value: { min: 1, max: 3 } },
    links: {
      enable: true,
      distance: 150,
      color: PARTICLE_COLOR,
      opacity: 0.5,
      width: 1,
    },
    move: {
      enable: true,
      speed: 0.5,
      direction: "none",
      random: false,
      straight: false,
      outModes: "out",
    },
  },
  // Events are read from the window, so the layer itself never takes the pointer.
  interactivity: {
    detectsOn: "window",
    events: {
      onHover: { enable: true, mode: "grab" },
      onClick: { enable: true, mode: "push" },
    },
    modes: {
      grab: { distance: 140, links: { opacity: 1 } },
      push: { quantity: 2 },
    },
  },
};

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

function subscribeToMotionPreference(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Animation runs only when the visitor has not asked for reduced motion, and
// only where the browser can say so (not during the static export). The
// particle engine draws with OffscreenCanvas (Safari 16.4 and later); where it
// is missing, the backdrop is simply left out instead of failing (REVAMP_05).
function allowsMotion() {
  return (
    typeof OffscreenCanvas === "function" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(MOTION_QUERY).matches
  );
}

function allowsMotionOnServer() {
  return false;
}

// A decorative animated backdrop: fixed behind all content, hidden from
// assistive technology, never intercepting clicks, and absent for visitors
// who prefer reduced motion.
export default function ParticlesBackground() {
  const motionAllowed = useSyncExternalStore(
    subscribeToMotionPreference,
    allowsMotion,
    allowsMotionOnServer,
  );

  if (!motionAllowed) return null;

  return (
    <div className={styles.layer} aria-hidden="true">
      <ParticlesProvider init={loadParticlePlugins}>
        <Particles id="tsparticles" className={styles.canvas} options={OPTIONS} />
      </ParticlesProvider>
    </div>
  );
}
