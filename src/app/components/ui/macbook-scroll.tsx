import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "./utils";

type MacbookScrollProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  src: string;
  showGradient?: boolean;
  className?: string;
};

export default function MacbookScroll({
  title,
  subtitle,
  badge,
  src,
  showGradient = true,
  className,
}: MacbookScrollProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const glowTopRef = useRef<HTMLDivElement | null>(null);
  const glowBottomRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef({
    currentScroll: 0,
    targetScroll: 0,
    currentPointerX: 0,
    currentPointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0,
    currentProgress: 0,
    targetProgress: 0,
  });
  const rafRef = useRef<number | null>(null);

  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

  useEffect(() => {
    const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

    const updateTargets = () => {
      const state = motionRef.current;
      state.targetScroll = window.scrollY;

      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const progress = clamp(1 - rect.top / viewportHeight, 0, 1);
      state.targetProgress = progress;
    };

    const animate = () => {
      const state = motionRef.current;

      state.currentScroll = lerp(state.currentScroll, state.targetScroll, 0.08);
      state.currentPointerX = lerp(state.currentPointerX, state.targetPointerX, 0.08);
      state.currentPointerY = lerp(state.currentPointerY, state.targetPointerY, 0.08);
      state.currentProgress = lerp(state.currentProgress, state.targetProgress, 0.08);

      const depth = (state.currentProgress - 0.5) * 2;
      const floatShift = Math.sin(state.currentScroll * 0.0025) * 12;
      const cardLift = Math.sin(state.currentScroll * 0.0015) * 6;
      const x = state.currentPointerX;
      const y = state.currentPointerY;

      if (contentRef.current) {
        contentRef.current.style.transform = `translate3d(0, ${-state.currentScroll * 0.025 + floatShift}px, 0) scale(${1 + state.currentProgress * 0.015})`;
      }

      if (frameRef.current) {
        frameRef.current.style.transform = `translate3d(${x * 18}px, ${depth * -18 + y * 8 + cardLift}px, 0) rotateX(${y * -5}deg) rotateY(${x * 7}deg) scale(${1 + state.currentProgress * 0.06})`;
      }

      if (screenRef.current) {
        screenRef.current.style.transform = `translate3d(${x * 8}px, ${depth * -24 + floatShift * 0.2}px, 0) rotateX(${y * -4}deg) rotateY(${x * 4}deg)`;
      }

      if (glowTopRef.current) {
        glowTopRef.current.style.transform = `translate3d(${x * 12}px, ${y * 10 + depth * 20 + 10}px, 0)`;
      }

      if (glowBottomRef.current) {
        glowBottomRef.current.style.transform = `translate3d(${x * -10}px, ${y * -8 - depth * 18 - 6}px, 0)`;
      }

      rafRef.current = window.requestAnimationFrame(animate);
    };

    updateTargets();
    window.addEventListener("scroll", updateTargets, { passive: true });
    window.addEventListener("resize", updateTargets);
    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("scroll", updateTargets);
      window.removeEventListener("resize", updateTargets);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className={cn("relative w-full overflow-hidden py-20 sm:py-24 lg:py-28", className)}
      style={{ perspective: "1400px" }}
    >
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-sky-100/60 to-transparent dark:from-sky-500/10" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-emerald-100/60 to-transparent dark:from-emerald-500/10" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-14">
          {badge ? <div className="mb-4 flex justify-center">{badge}</div> : null}
          <div className="text-balance text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            {title}
          </div>
          {subtitle ? (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
              {subtitle}
            </p>
          ) : null}
        </div>

        <div ref={contentRef} className="relative w-full will-change-transform">
          <div className="mx-auto max-w-6xl">
            <div className="relative mx-auto w-full max-w-5xl">
              <div
                ref={glowTopRef}
                className="pointer-events-none absolute inset-x-6 top-0 -z-10 h-24 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/10"
              />
              <div
                ref={glowBottomRef}
                className="pointer-events-none absolute inset-x-0 top-10 -z-10 h-96 rounded-full bg-emerald-300/25 blur-3xl dark:bg-emerald-500/10"
              />

              <div
                ref={frameRef}
                className="relative mx-auto aspect-[16/10] w-full rounded-[2rem] border border-slate-200 bg-slate-950 p-3 shadow-[0_30px_80px_rgba(15,23,42,0.2)] will-change-transform dark:border-white/10 dark:bg-black sm:rounded-[2.5rem] sm:p-4"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-[1.5rem] bg-slate-900 ring-1 ring-white/10 sm:rounded-[2rem]">
                  <div
                    ref={screenRef}
                    className="relative h-full w-full origin-center will-change-transform"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <img
                      src={src}
                      alt="Startup dashboard preview"
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                    />
                    {showGradient ? (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/10" />
                    ) : null}
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-[18%] -bottom-4 h-5 rounded-full bg-slate-950/80 blur-md dark:bg-black/90" />
                <div className="pointer-events-none absolute inset-x-[10%] -bottom-2 h-6 rounded-full bg-black/40 blur-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
