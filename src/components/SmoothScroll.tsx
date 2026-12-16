"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { cancelFrame, frame, type FrameData } from "framer-motion";
import "lenis/dist/lenis.css";

declare global {
  interface Window {
    __lenis?: Lenis | null;
    __bravemirIntroDone?: boolean;
    /** True while an in-page navigation scroll runs; the header stays put meanwhile. */
    __bravemirNavigating?: boolean;
  }
}

type Ctx = {
  /** The running Lenis instance, or null (reduced motion, before mount). */
  lenis: Lenis | null;
  /** Scroll to "#id" (or "#top") with header offset, then move focus there for keyboard and AT users. */
  scrollToHash: (hash: string) => void;
};

const SmoothScrollContext = createContext<Ctx | null>(null);

/** Height of the fixed header, used for targets that are not sections. */
function headerOffset() {
  return document.querySelector("header")?.getBoundingClientRect().height ?? 72;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let navTimer = 0;
function setNavigating(on: boolean) {
  window.clearTimeout(navTimer);
  window.__bravemirNavigating = on;
  // Safety net in case a completion callback never fires (interrupted by the user, etc.).
  if (on) navTimer = window.setTimeout(() => (window.__bravemirNavigating = false), 2500);
}

function focusTarget(target: HTMLElement) {
  // Move focus without letting the browser jump-scroll; makes skip links and nav work for keyboard users.
  if (!target.hasAttribute("tabindex") && !target.matches("a[href],button,input,select,textarea")) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
}

function scrollToHashWith(lenis: Lenis | null, hash: string) {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const target = id && id !== "top" ? document.getElementById(id) : null;
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
  const done = () => window.setTimeout(() => setNavigating(false), 120);

  setNavigating(true);

  if (!target) {
    // force: navigation must never silently no-op while Lenis is paused (intro, menu closing).
    if (lenis) lenis.scrollTo(0, { force: true, onComplete: done });
    else {
      window.addEventListener("scrollend", done, { once: true });
      window.scrollTo({ top: 0, behavior });
    }
    if (window.location.hash) history.pushState(null, "", window.location.pathname + window.location.search);
    // Keyboard focus goes back to the top of the page with the view.
    const main = document.getElementById("main");
    if (main) focusTarget(main);
    return;
  }

  // Sections pad their own tops for the header, and pinned stages must land pinned: land on the
  // section edge. Anything else gets the header height as an offset.
  const offset = target.tagName === "SECTION" ? 0 : -headerOffset();

  if (lenis) {
    lenis.scrollTo(target, { offset, force: true, onComplete: done });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.addEventListener("scrollend", done, { once: true });
    window.scrollTo({ top, behavior });
  }

  history.pushState(null, "", `#${id}`);
  focusTarget(target);
}

/*
 * Inertial wheel scrolling. Lenis drives the native window scroll (no transformed wrapper),
 * so framer-motion's useScroll, position: sticky and scroll-margin keep working unchanged.
 * Touch input is left native. Disabled entirely for prefers-reduced-motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;
    let update: ((data: FrameData) => void) | null = null;

    const start = () => {
      if (instance) return;
      instance = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false, autoRaf: false });
      // Driven from framer-motion's frame loop, so scroll-linked layers read the same scroll
      // position in the same frame (no one-frame parallax lag).
      const lenisRef = instance;
      update = ({ timestamp }: FrameData) => lenisRef.raf(timestamp);
      frame.update(update, true);
      window.__lenis = instance;
      setLenis(instance);
    };
    const stop = () => {
      if (update) cancelFrame(update);
      update = null;
      instance?.destroy();
      instance = null;
      window.__lenis = null;
      setLenis(null);
    };
    const sync = () => (mq.matches ? stop() : start());

    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stop();
    };
  }, []);

  const scrollToHash = useCallback((hash: string) => scrollToHashWith(lenis, hash), [lenis]);

  // Any same-page anchor not handled by its own onClick (hero cue, footer, skip link) goes through here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (href.length > 1 && href !== "#top" && !document.getElementById(decodeURIComponent(href.slice(1)))) return;
      e.preventDefault();
      scrollToHashWith(window.__lenis ?? null, href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return <SmoothScrollContext.Provider value={{ lenis, scrollToHash }}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): Ctx {
  const ctx = useContext(SmoothScrollContext);
  if (ctx) return ctx;
  return { lenis: null, scrollToHash: (hash) => scrollToHashWith(null, hash) };
}
