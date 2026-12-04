"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import MetaBalls from "./MetaBalls";

/**
 * Full-screen theme-aware preloader featuring the interactive WebGL2 MetaBalls
 * cluster in Career Ops' obsidian/alabaster + violet palette.
 */
export function Preloader({ theme }: { theme: "dark" | "light" }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, reduced ? 120 : 950);
    return () => window.clearTimeout(timer);
  }, []);

  const isDark = theme === "dark";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="career-ops-preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading Career Ops"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        >
          <div className="relative h-[420px] w-full max-w-2xl">
            <MetaBalls
              color={isDark ? "#B497CF" : "#5227FF"}
              cursorBallColor={isDark ? "#5227FF" : "#7C3AED"}
              variant="contour"
              motion="orbit"
              speed={0.45}
              ballCount={15}
              animationSize={28}
              clumpFactor={0.95}
              gooeyness={0.55}
              stickiness={0.5}
              stretch={0.5}
              wobble={0.5}
              lineWidth={1.5}
              rings={4}
              enableTransparency
            />
          </div>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex items-center gap-2.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)]/85 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
              <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Career Ops
              </span>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              Initializing Career OS
            </p>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1 font-mono text-[11px] text-[var(--text-muted)] backdrop-blur-sm transition-colors hover:border-[var(--border-default)] hover:text-[var(--text-primary)]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
