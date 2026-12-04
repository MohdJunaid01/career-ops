"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./staggered-menu.css";

export interface StaggeredMenuItem {
  id: string;
  label: string;
  ariaLabel: string;
  active?: boolean;
  onSelect: () => void;
}

export interface StaggeredMenuProps {
  position?: "left" | "right";
  colors?: string[];
  items?: StaggeredMenuItem[];
  displayItemNumbering?: boolean;
  className?: string;
  logoUrl?: string;
  onLogoClick?: () => void;
  menuButtonColor?: string;
  openMenuButtonColor?: string;
  accentColor?: string;
  changeMenuColorOnOpen?: boolean;
  isFixed?: boolean;
  closeOnClickAway?: boolean;
  footerSlot?: React.ReactNode;
}

/**
 * Animated left-side StaggeredMenu powered by GSAP with staggered background
 * pre-layers, text-reveal items, Menu/Close text slide, click-away & Escape
 * handling, reduced-motion support, and clean GSAP context cleanup.
 */
export const StaggeredMenu: React.FC<StaggeredMenuProps> = ({
  position = "left",
  colors = ["#B497CF", "#5227FF"],
  items = [],
  displayItemNumbering = true,
  className = "",
  logoUrl = "/career-ops-logo.svg",
  onLogoClick,
  menuButtonColor = "#F5F5F7",
  openMenuButtonColor = "#B497CF",
  accentColor = "#B497CF",
  changeMenuColorOnOpen = true,
  isFixed = true,
  closeOnClickAway = true,
  footerSlot,
}) => {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const preLayersRef = useRef<HTMLDivElement | null>(null);
  const preLayerElsRef = useRef<HTMLElement[]>([]);
  const plusHRef = useRef<HTMLSpanElement | null>(null);
  const plusVRef = useRef<HTMLSpanElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const textInnerRef = useRef<HTMLSpanElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);
  const spinTweenRef = useRef<gsap.core.Tween | null>(null);
  const textCycleAnimRef = useRef<gsap.core.Tween | null>(null);
  const colorTweenRef = useRef<gsap.core.Tween | null>(null);

  const [textLines, setTextLines] = useState<string[]>(["Menu", "Close"]);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      const plusH = plusHRef.current;
      const plusV = plusVRef.current;
      const icon = iconRef.current;
      const textInner = textInnerRef.current;
      if (!panel || !plusH || !plusV || !icon || !textInner) return;

      const preLayers = preContainer
        ? (Array.from(preContainer.querySelectorAll(".sm-prelayer")) as HTMLElement[])
        : [];
      preLayerElsRef.current = preLayers;

      const offscreen = position === "left" ? -100 : 100;
      gsap.set([panel, ...preLayers], { x: 0, xPercent: offscreen });
      gsap.set(plusH, { transformOrigin: "50% 50%", rotate: 0 });
      gsap.set(plusV, { transformOrigin: "50% 50%", rotate: 90 });
      gsap.set(icon, { rotate: 0, transformOrigin: "50% 50%" });
      gsap.set(textInner, { yPercent: 0 });
      if (toggleBtnRef.current) {
        gsap.set(toggleBtnRef.current, { color: menuButtonColor });
      }
    });
    return () => ctx.revert();
  }, [menuButtonColor, position]);

  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    closeTweenRef.current?.kill();

    const itemEls = Array.from(
      panel.querySelectorAll(".sm-panel-itemLabel")
    ) as HTMLElement[];
    const numberEls = Array.from(
      panel.querySelectorAll(".sm-panel-list[data-numbering] .sm-panel-item")
    ) as HTMLElement[];

    if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 6 });
    if (numberEls.length) gsap.set(numberEls, { "--sm-num-opacity": 0 });

    const reduced = prefersReducedMotion();
    const tl = gsap.timeline({ paused: true });

    layers.forEach((el, i) => {
      tl.to(
        el,
        {
          x: 0,
          xPercent: 0,
          duration: reduced ? 0.01 : 0.45,
          ease: "power4.out",
        },
        reduced ? 0 : i * 0.06
      );
    });

    const panelStart = reduced ? 0 : layers.length * 0.06 + 0.05;
    tl.to(
      panel,
      {
        x: 0,
        xPercent: 0,
        duration: reduced ? 0.01 : 0.55,
        ease: "power4.out",
      },
      panelStart
    );

    if (itemEls.length) {
      tl.to(
        itemEls,
        {
          yPercent: 0,
          rotate: 0,
          duration: reduced ? 0.01 : 0.75,
          ease: "power4.out",
          stagger: reduced ? 0 : 0.06,
        },
        panelStart + (reduced ? 0 : 0.12)
      );
    }

    if (numberEls.length) {
      tl.to(
        numberEls,
        {
          duration: reduced ? 0.01 : 0.45,
          ease: "power2.out",
          "--sm-num-opacity": 1,
          stagger: reduced ? 0 : 0.05,
        },
        panelStart + (reduced ? 0 : 0.18)
      );
    }

    openTlRef.current = tl;
    return tl;
  }, []);

  const playOpen = useCallback(() => {
    const tl = buildOpenTimeline();
    tl?.play(0);
  }, [buildOpenTimeline]);

  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;
    closeTweenRef.current?.kill();

    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return;

    const reduced = prefersReducedMotion();
    const offscreen = position === "left" ? -100 : 100;
    closeTweenRef.current = gsap.to([...layers, panel], {
      x: 0,
      xPercent: offscreen,
      duration: reduced ? 0.01 : 0.3,
      ease: "power3.in",
      overwrite: "auto",
    });
  }, [position]);

  const animateToggleUI = useCallback(
    (opening: boolean) => {
      const icon = iconRef.current;
      const textInner = textInnerRef.current;
      const btn = toggleBtnRef.current;
      const reduced = prefersReducedMotion();

      if (icon) {
        spinTweenRef.current?.kill();
        spinTweenRef.current = gsap.to(icon, {
          rotate: opening ? 225 : 0,
          duration: reduced ? 0.01 : opening ? 0.65 : 0.35,
          ease: opening ? "power4.out" : "power3.inOut",
          overwrite: "auto",
        });
      }

      if (btn && changeMenuColorOnOpen) {
        colorTweenRef.current?.kill();
        colorTweenRef.current = gsap.to(btn, {
          color: opening ? openMenuButtonColor : menuButtonColor,
          duration: reduced ? 0.01 : 0.25,
          ease: "power2.out",
        });
      }

      if (textInner) {
        textCycleAnimRef.current?.kill();
        const targetLabel = opening ? "Close" : "Menu";
        const currentLabel = opening ? "Menu" : "Close";
        setTextLines([currentLabel, targetLabel]);
        gsap.set(textInner, { yPercent: 0 });
        textCycleAnimRef.current = gsap.to(textInner, {
          yPercent: -50,
          duration: reduced ? 0.01 : 0.32,
          ease: "power3.out",
        });
      }
    },
    [changeMenuColorOnOpen, menuButtonColor, openMenuButtonColor]
  );

  const closeMenu = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    playClose();
    animateToggleUI(false);
    requestAnimationFrame(() => toggleBtnRef.current?.focus());
  }, [animateToggleUI, playClose]);

  const toggleMenu = useCallback(() => {
    const next = !openRef.current;
    openRef.current = next;
    setOpen(next);
    if (next) playOpen();
    else playClose();
    animateToggleUI(next);
  }, [animateToggleUI, playClose, playOpen]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeMenu]);

  const layerColors = colors.slice(0, 2);

  return (
    <div className="sm-scope">
      <div
        className={`staggered-menu-wrapper ${isFixed ? "fixed-wrapper" : ""} ${className}`}
        style={{ "--sm-accent": accentColor } as React.CSSProperties}
        data-position={position}
        data-open={open || undefined}
      >
        {/* Subtle Backdrop */}
        <div
          className="sm-backdrop"
          aria-hidden="true"
          onClick={() => {
            if (closeOnClickAway && open) closeMenu();
          }}
        />

        {/* Staggered Background Layers */}
        <div ref={preLayersRef} className="sm-prelayers" aria-hidden="true">
          {layerColors.map((c, idx) => (
            <div
              key={idx}
              className="sm-prelayer"
              style={{ background: c }}
            />
          ))}
        </div>

        {/* Top-Left Header: Toggle + Brand Logo */}
        <header className="staggered-menu-header" aria-label="Primary navigation header">
          {onLogoClick ? (
            <button
              type="button"
              onClick={() => {
                if (open) closeMenu();
                onLogoClick();
              }}
              className="sm-logo"
              aria-label="Career Ops Home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoUrl} alt="Career Ops" className="sm-logo-img" />
            </button>
          ) : (
            <div className="sm-logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoUrl} alt="Career Ops" className="sm-logo-img" />
            </div>
          )}

          <button
            ref={toggleBtnRef}
            className="sm-toggle"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="career-ops-staggered-panel"
            onClick={toggleMenu}
            type="button"
          >
            <span className="sm-toggle-textWrap" aria-hidden="true">
              <span ref={textInnerRef} className="sm-toggle-textInner">
                {textLines.map((line, idx) => (
                  <span key={idx} className="sm-toggle-line">
                    {line}
                  </span>
                ))}
              </span>
            </span>
            <span ref={iconRef} className="sm-icon" aria-hidden="true">
              <span ref={plusHRef} className="sm-icon-line" />
              <span ref={plusVRef} className="sm-icon-line" />
            </span>
          </button>
        </header>

        {/* Left Navigation Panel */}
        <aside
          id="career-ops-staggered-panel"
          ref={panelRef}
          className="staggered-menu-panel"
          aria-hidden={!open}
          aria-label="Career Ops navigation"
        >
          <div className="sm-panel-inner">
            <ul
              className="sm-panel-list"
              data-numbering={displayItemNumbering ? "" : undefined}
            >
              {items.map((item) => (
                <li key={item.id} className="sm-panel-itemWrap">
                  <button
                    type="button"
                    className="sm-panel-item"
                    aria-label={item.ariaLabel}
                    aria-current={item.active ? "page" : undefined}
                    tabIndex={open ? 0 : -1}
                    onClick={() => {
                      closeMenu();
                      item.onSelect();
                    }}
                  >
                    <span className="sm-panel-itemLabel">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>

            {footerSlot && (
              <div className="border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--nav-muted)]">
                {footerSlot}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default StaggeredMenu;
