"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";

/**
 * The heading, text and buttons are plain and never fade in: they must be
 * readable the moment the page opens.
 *
 * The background is one short, silent loop (about 2.4 MB). Don't point it at a
 * full case-study film: those run to 73 MB and play on every visit.
 */
export function Hero({ videoSrc, poster }: { videoSrc: string; poster: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.pause();
      return;
    }
    // React doesn't reliably set the muted attribute, which autoplay needs.
    el.muted = true;
    el.play().catch(() => {});
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current || !bgRef.current) return;

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    // GSAP + ScrollTrigger (~70KB) is only needed once the user scrolls, so it
    // loads as a separate chunk rather than blocking first paint.
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        gsap.to(bgRef.current, {
          scale: 1.18,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }, sectionRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex h-[100svh] min-h-[560px] w-full items-end overflow-hidden bg-obsidian-950"
    >
      <div ref={bgRef} className="absolute inset-0">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/45 to-obsidian-950/25" />
      </div>

      <div className="container relative z-10 pb-28 pt-32 md:pb-24">
        <p
          className="mb-5 text-xs uppercase tracking-widest2 text-obsidian-100"
        >
          {siteConfig.fullName} · {siteConfig.location}
        </p>

        <h1 className="max-w-4xl text-balance font-display text-[clamp(2.5rem,5.6vw,5.5rem)] font-medium leading-[1.02] text-white">
          {siteConfig.heroTitle}
        </h1>

        <p
          className="mt-6 max-w-xl text-base text-obsidian-100 md:text-lg"
        >
          {siteConfig.heroSubtitle}
        </p>

        <div
          className="mt-8 flex flex-wrap gap-3"
        >
          <Button asChild>
            <Link href="/#contact">
              Start a Project <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/#work">See the Work</Link>
          </Button>
        </div>
      </div>

      <div
        className="absolute bottom-28 right-8 hidden animate-fade-in flex-col items-center gap-3 text-obsidian-200 lg:flex"
        style={{ animationDelay: "700ms" }}
      >
        <span className="text-[10px] uppercase tracking-widest2 [writing-mode:vertical-rl]">
          Scroll
        </span>
        <ArrowDown className="h-4 w-4 animate-bob motion-reduce:animate-none" />
      </div>
    </section>
  );
}
