"use client";

import { useEffect, useSyncExternalStore, type CSSProperties } from "react";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { WordmarkFrame, WORDMARK_TYPE } from "@/components/Hero";

const WORD = "BRAVEMIR".split("");
const SEEN_KEY = "bravemir-intro-seen";
export const INTRO_DONE_EVENT = "bravemir:intro-done";

/*
 * Timeline (seconds from page load; the sequence itself is CSS, see .intro-curtain in globals.css):
 *   0.10  letters rise one by one (0.06s stagger, 0.7s each) -> settled at ~1.22
 *   1.30  curtain lifts upward (clip-path, 0.8s). The letters do not move: they sit exactly where
 *         the hero's letters sit, so the lift is a match cut onto the photo behind the same word.
 *   1.62  "intro-done" is dispatched (mid-lift) so the photo settle meets the opening curtain
 *   2.10  curtain gone (visibility: hidden, pointer-events: none)
 */
const T = { done: 1620, end: 2150 };

function announceDone() {
  if (window.__bravemirIntroDone) return;
  window.__bravemirIntroDone = true;
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}

/** Has the intro finished (or been skipped)? Safe to call before mount (returns false). */
export function isIntroDone() {
  return typeof window !== "undefined" && window.__bravemirIntroDone === true;
}

const noopSubscribe = () => () => {};
/** True when the inline head script chose to play the intro on this load (false on the server). */
export function useIntroPlayed() {
  return useSyncExternalStore(
    noopSubscribe,
    () => document.documentElement.dataset.intro === "play",
    () => false,
  );
}

/*
 * One-time page-load curtain. Always in the HTML but display:none unless html[data-intro=play],
 * which the inline script in layout.tsx sets before first paint (never for reduced motion, a deep
 * link or a repeat view in the session). JS only reports the timing and holds scrolling still.
 */
export function Intro() {
  const played = useIntroPlayed();
  const { lenis } = useSmoothScroll();

  useEffect(() => {
    if (!played) {
      announceDone();
      return;
    }
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Storage blocked: nothing to remember.
    }
    const now = performance.now();
    const id = window.setTimeout(announceDone, Math.max(0, T.done - now));
    return () => window.clearTimeout(id);
  }, [played]);

  // Hold the page still while the curtain is up.
  useEffect(() => {
    if (!played || !lenis) return;
    const left = T.end - performance.now();
    if (left <= 0) return;
    lenis.stop();
    const id = window.setTimeout(() => lenis.start(), left);
    return () => {
      window.clearTimeout(id);
      lenis.start();
    };
  }, [played, lenis]);

  return (
    <div aria-hidden="true" className="intro-curtain fixed inset-0 z-[55] bg-abyss text-paper">
      <WordmarkFrame>
        <p className={WORDMARK_TYPE}>
          <span className="block overflow-hidden pb-[0.06em]">
            {WORD.map((ch, i) => (
              <span key={i} className="intro-letter inline-block" style={{ "--i": i } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </p>
      </WordmarkFrame>
    </div>
  );
}
