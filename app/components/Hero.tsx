"use client";
import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import Link from "next/link";
import { useSettings } from "../theme/SettingsProvider";
import { legibilityFor, useSlideLuminance } from "../theme/legibility";
import { AUTO_REVEAL_MS, IDLE_RETURN_MS, INTRO_SEEN_KEY, Settings } from "../theme/config";
import BrandEmblem from "./BrandEmblem";
import { useSlideUrls } from "../theme/useSlideUrls";

type Phase = "playing" | "done";

const stats = [
  { value: "15+", label: "Years Experience" },
  { value: "24/7", label: "Available" },
  { value: "5★", label: "Google Rating" },
  { value: "5,000+", label: "Trips Completed" },
];

const particles = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 2 + ((i * 7) % 4),
  duration: 9 + ((i * 13) % 11),
  delay: -((i * 1.9) % 14),
}));

const streaks = [
  { top: 18, delay: 0, duration: 7 },
  { top: 37, delay: -2.5, duration: 9 },
  { top: 58, delay: -5, duration: 8 },
  { top: 76, delay: -1.2, duration: 10 },
  { top: 90, delay: -6.5, duration: 7.5 },
];

function shouldSkipIntro(s: Settings) {
  return location.hash === "#booking" || (s.introReturn === "once" && sessionStorage.getItem(INTRO_SEEN_KEY) === "1");
}

export default function Hero() {
  const { settings, loaded } = useSettings();
  const { slogan1, slogan2 } = settings.business;
  const slides = settings.slides;
  const slideUrls = useSlideUrls(slides.map((x) => x.src));

  // Pick light/dark text and halo strength from the photo behind the headline
  const slideLums = useSlideLuminance(slideUrls);
  const [phase, setPhaseState] = useState<Phase>("playing");
  const [current, setCurrent] = useState(0);
  const [finePointer, setFinePointer] = useState<boolean | null>(null);

  const setPhase = useCallback((p: Phase) => {
    document.documentElement.dataset.intro = p;
    setPhaseState(p);
  }, []);

  const reveal = useCallback(() => {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    setPhase("done");
  }, [setPhase]);

  // On a hard load the head script has already set data-intro; on client-side navigation it hasn't.
  useLayoutEffect(() => {
    const d = document.documentElement.dataset;
    if (!d.intro) d.intro = shouldSkipIntro(settings) ? "done" : "playing";
    setPhaseState(d.intro as Phase);
    setFinePointer(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    return () => { delete document.documentElement.dataset.intro; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const slideSeconds = phase === "playing" ? settings.background.introSlide : settings.background.homeSlide;
  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % Math.max(1, slides.length)), Math.max(2, slideSeconds) * 1000);
    return () => clearInterval(t);
  }, [slideSeconds, slides.length]);

  // Booking-view headline alternates between the company name and the slogan
  const [showName, setShowName] = useState(false);
  const { alternate, interval } = settings.headline;
  useEffect(() => {
    // Open on the company name, then alternate with the slogan
    setShowName(alternate);
    if (phase !== "done" || !alternate) return;
    const t = setInterval(() => setShowName((v) => !v), Math.max(2, interval) * 1000);
    return () => clearInterval(t);
  }, [phase, alternate, interval]);

  // Next.js updates the hash via pushState (no hashchange event), so Book Now also
  // dispatches "wl:book", and the hash is re-checked once after client-side navigation.
  useEffect(() => {
    const onBook = () => reveal();
    const onHash = () => { if (location.hash === "#booking") reveal(); };
    const raf = requestAnimationFrame(onHash);
    window.addEventListener("wl:book", onBook);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wl:book", onBook);
      window.removeEventListener("hashchange", onHash);
    };
  }, [reveal]);

  // Intro → booking view triggers
  useEffect(() => {
    if (phase !== "playing" || !loaded || finePointer === null) return;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      window.addEventListener(type, fn, opts);
      cleanups.push(() => window.removeEventListener(type, fn, opts));
    };

    if (finePointer) {
      let travelled = 0;
      let last: { x: number; y: number } | null = null;
      on("mousemove", (e) => {
        if (last) travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y);
        last = { x: e.clientX, y: e.clientY };
        if (travelled > 40) reveal();
      });
      on("wheel", reveal, { passive: true });
      on("keydown", reveal);
    } else {
      on("click", reveal);
      on("touchmove", reveal, { passive: true });
      if (settings.touchReveal === "auto") {
        const t = setTimeout(reveal, AUTO_REVEAL_MS);
        cleanups.push(() => clearTimeout(t));
      }
    }
    return () => cleanups.forEach((c) => c());
  }, [phase, loaded, finePointer, settings.touchReveal, reveal]);

  // Booking view → back to intro when idle (if configured)
  useEffect(() => {
    if (phase !== "done" || !loaded || settings.introReturn !== "idle") return;
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const el = document.activeElement;
        if (el && ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) return arm();
        setPhase("playing");
      }, IDLE_RETURN_MS);
    };
    const events = ["mousemove", "pointerdown", "keydown", "wheel", "touchstart", "input"] as const;
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [phase, loaded, settings.introReturn, setPhase]);

  const legibleBase = { photoLum: slideLums[current], mode: settings.mode, setting: settings.headline.legibility, haloPct: settings.headline.halo };
  const introLegible = legibilityFor({ ...legibleBase, overlayPct: settings.background.introOverlay, blurPx: 0 });
  const homeLegible = legibilityFor({ ...legibleBase, overlayPct: 0 /* the headline sits above the bottom-only overlay */, blurPx: settings.background.homeBlur });

  const hint =
    finePointer === null ? "" :
    finePointer ? "Move your mouse to begin" :
    settings.touchReveal === "tap" ? "Tap anywhere to begin" : "";

  return (
    <section id="home" className="home-stage" aria-label="Wimbledon Executive Chauffeurs">
      {/* Background */}
      <div className="home-bg" aria-hidden>
        {slides.map((slide, i) => (
          <div
            key={slide.src + i}
            className={`home-slide kb-${i % 4}`}
            style={{ backgroundImage: slideUrls[i] ? `url(${slideUrls[i]})` : undefined, opacity: i === current ? 1 : 0 }}
          />
        ))}
        <div className="home-overlay" />
        <div className="home-fx">
        <div className="home-glow" />
        <div className="hero-grid" />
        {streaks.map((s, i) => (
          <span key={i} className="light-streak" style={{ top: `${s.top}%`, animationDelay: `${s.delay}s`, ["--d" as string]: `${s.duration}s` }} />
        ))}
        {particles.map((p, i) => (
          <span
            key={i}
            className="particle"
            style={{ left: `${p.left}%`, ["--s" as string]: `${p.size}px`, ["--d" as string]: `${p.duration}s`, animationDelay: `${p.delay}s` }}
          />
        ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-luxury-black to-transparent pointer-events-none" aria-hidden />

      {/* Intro: logo + name */}
      <div className="intro-layer" aria-hidden={phase === "done"} data-tone={introLegible.tone} style={{ ["--halo" as string]: introLegible.halo, ["--halo-sub" as string]: introLegible.haloSub }}>
        <BrandEmblem shimmer className="intro-emblem" />
        <h1 className="intro-title legible-text text-luxury-text uppercase" aria-label="Wimbledon">
          {"WIMBLEDON".split("").map((ch, i) => (
            <span key={i} className="intro-letter" style={{ animationDelay: `${0.6 + i * 0.08}s` }}>{ch}</span>
          ))}
        </h1>
        <span className="intro-rule" />
        <p className="intro-sub legible-gold legible-sub gold-text uppercase">Executive Chauffeurs</p>
        {hint && <p className="intro-hint legible-text legible-sub font-sans font-medium uppercase">{hint}</p>}
        <p className="intro-car legible-sub font-sans font-semibold text-gold uppercase">{slides[current % slides.length]?.name}</p>
      </div>

      {/* Booking view */}
      <div className="reveal-layer" aria-hidden={phase === "playing"} data-tone={homeLegible.tone} style={{ ["--halo" as string]: homeLegible.halo, ["--halo-sub" as string]: homeLegible.haloSub }}>
        <div className="reveal-inner">
        <div className="reveal-top">
        <div className="rv rv-1 home-badge inline-flex items-center gap-3 px-4 py-2 border border-gold/30 bg-luxury-black/50 backdrop-blur-sm">
          <span className="avail-dot flex-shrink-0" />
          <span className="text-xs sm:text-sm tracking-[0.18em] sm:tracking-[0.3em] uppercase text-gold font-sans font-semibold">
            <span className="hidden sm:inline">London&apos;s Premier Chauffeur · </span>Available 24/7
          </span>
        </div>

        <h2 className="rv rv-2 headline-swap font-serif leading-[0.95] text-center select-none">
          <span data-active={!showName} aria-hidden={showName} className="flex flex-col items-center justify-center">
            <span className="home-h1-a block legible-text text-luxury-text font-bold tracking-tight" style={{ ["--len" as string]: Math.max(13, slogan1.length) }}>{slogan1}</span>
            <span className="home-h1-b block gold-text headline-fx legible-gold font-bold italic tracking-tight px-3" style={{ ["--len" as string]: Math.max(11, slogan2.length) }}>{slogan2}</span>
          </span>
          <span data-active={showName} aria-hidden={!showName} className="brand-lockup">
            <BrandEmblem shimmer className="brand-lockup-emblem" />
            <span className="brand-lockup-name legible-text text-luxury-text uppercase">Wimbledon</span>
            <span className="brand-lockup-sub">
              <span className="brand-lockup-rule" />
              <span className="brand-lockup-tag gold-text headline-fx legible-gold whitespace-nowrap px-1">Executive Chauffeurs</span>
              <span className="brand-lockup-rule" />
            </span>
          </span>
        </h2>
        </div>

        {/* Bottom group sits on the bottom-only overlay so the photo above stays clear */}
        <div className="reveal-bottom">
        <p className="rv rv-3 home-tagline legible-text legible-sub text-base md:text-lg font-sans font-normal max-w-xl text-center leading-relaxed">
          Executive chauffeur services across London and the South East. Airport transfers,
          corporate accounts &amp; private events.
        </p>

        <div className="rv rv-4 flex flex-col sm:flex-row items-stretch justify-center gap-3 sm:gap-4 w-full max-w-xs">
          <Link href="/quote" className="shine-btn neon-pulse flex-1 home-cta text-center bg-gold-gradient text-on-accent text-sm tracking-[0.25em] uppercase font-sans font-bold">
            Get Quote
          </Link>
        </div>

        <div className="rv rv-5 home-stats grid grid-cols-4 gap-4 sm:gap-8 w-full max-w-3xl">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-serif text-2xl md:text-4xl gold-text font-bold">{stat.value}</div>
              <div className="text-luxury-muted text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase font-sans mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
        </div>
        </div>
      </div>
    </section>
  );
}
