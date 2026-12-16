"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import type { Locale } from "@/lib/i18n";

const SECTIONS = ["about", "vision", "values", "contact"] as const;

function LangSwitch({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  const options: Locale[] = ["ko", "en"];
  return (
    <div role="group" aria-label={t.langLabel} className={`flex items-center gap-3 ${className}`}>
      {options.map((l) => {
        const active = locale === l;
        return (
          <button
            key={l}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(l)}
            className={`-my-2 inline-flex min-h-6 min-w-6 items-center justify-center px-1 py-2 text-xs transition-colors duration-200 ${
              active ? "text-paper" : "text-mist hover:text-paper"
            }`}
          >
            {l.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}

export function Header() {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Scroll: solid background past the hero, hide on scroll down / show on scroll up.
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setSolid(y > window.innerHeight * 0.8);
      const delta = y - lastY.current;
      // Never slide away while keyboard focus is inside the header (WCAG 2.4.11).
      const focusInside = headerRef.current?.contains(document.activeElement) ?? false;
      if (y < 80 || focusInside) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      lastY.current = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Mobile menu: lock body scroll, close on Escape, close if viewport grows to md+.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    // The menu covers the page: take the page behind it out of the tab order and the a11y tree.
    const background = [document.getElementById("main"), document.getElementById("site-footer")];
    background.forEach((el) => el?.setAttribute("inert", ""));
    const raf = window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus();
    });
    return () => {
      window.cancelAnimationFrame(raf);
      background.forEach((el) => el?.removeAttribute("inert"));
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const visible = open || !hidden;
  const barBg = solid && !open ? "bg-abyss/95 border-line-dark" : "bg-transparent border-transparent";

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        {t.skip}
      </a>

      <motion.header
        ref={headerRef}
        onFocusCapture={() => setHidden(false)}
        initial={false}
        animate={{ y: visible ? 0 : "-100%" }}
        transition={reduce ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 border-b text-paper transition-colors duration-300 ${barBg}`}
      >
        <div className="gutter flex h-16 items-center justify-between md:h-[4.5rem]">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
            }}
            className="font-wide text-[0.95rem] font-semibold tracking-[0.02em] md:text-base"
          >
            BRAVEMIR
          </a>

          <div className="hidden items-center gap-10 md:flex">
            <nav aria-label={t.navLabel}>
              <ul className="flex items-center gap-8">
                {SECTIONS.map((id) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="text-sm text-paper/80 transition-colors duration-200 hover:text-paper"
                    >
                      {t.nav[id]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <span aria-hidden className="h-4 w-px bg-line-dark" />
            <LangSwitch />
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className="-mr-2 p-2 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.menuClose : t.menuOpen}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} strokeWidth={1.5} aria-hidden /> : <Menu size={22} strokeWidth={1.5} aria-hidden />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            key="mobile-menu"
            role="dialog"
            aria-label={t.navLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-40 flex flex-col bg-abyss pt-16 text-paper md:hidden"
          >
            <nav aria-label={t.navLabel} className="gutter flex flex-1 flex-col justify-center">
              <ul className="flex flex-col gap-6">
                {SECTIONS.map((id) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={() => setOpen(false)}
                      className="font-wide text-[clamp(2rem,10vw,3rem)] font-medium leading-none tracking-[-0.01em]"
                    >
                      {t.nav[id]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="gutter border-t border-line-dark py-8">
              <LangSwitch className="-ml-3 gap-2 [&>button]:min-h-11 [&>button]:min-w-11 [&>button]:text-sm" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
