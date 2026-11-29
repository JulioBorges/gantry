import { useEffect, useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, MotionConfig } from 'motion/react';
import { translations } from '../i18n/translations';
import { useLocale } from '../i18n/useLocale';

interface HeroCraneStageProps {
  imageSrc: string;
}

const FACTORY_STEPS = ['SPEC', 'PLAN', 'TDD', 'CRITIC', 'VERIFIED'] as const;

export function HeroCraneStage({ imageSrc }: HeroCraneStageProps) {
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [5, -5]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), {
    stiffness: 150,
    damping: 20,
  });

  const glareX = useSpring(useTransform(mouseX, [0, 1], ['0%', '100%']), {
    stiffness: 140,
    damping: 22,
  });
  const glareY = useSpring(useTransform(mouseY, [0, 1], ['0%', '100%']), {
    stiffness: 140,
    damping: 22,
  });

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % FACTORY_STEPS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const dict = translations[locale]?.hero ?? translations.en.hero;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative w-full max-w-lg"
        style={{ perspective: '1000px' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Ambient halo behind the rig */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 sm:-inset-6 rounded-3xl opacity-75 blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(255,153,0,0.22) 0%, rgba(245,158,11,0.06) 45%, transparent 72%)',
          }}
        />

        <motion.div
          data-testid="crane-visual-rig"
          className="hero-rig relative rounded-2xl border border-white/[0.12] bg-obsidian-950/90 p-3.5 shadow-raised overflow-hidden"
          style={
            reduceMotion
              ? undefined
              : {
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                }
          }
        >
          {/* Specular pointer glare */}
          {!reduceMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen"
              style={{
                background:
                  'radial-gradient(280px circle at var(--gx) var(--gy), rgba(255,180,64,0.28), transparent 70%)',
                ['--gx' as string]: glareX,
                ['--gy' as string]: glareY,
              }}
            />
          )}

          {/* Top animated beam hairline */}
          <div aria-hidden="true" className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/[0.06] mb-3">
            <div className="animate-beam h-full w-1/4 bg-gradient-to-r from-transparent via-amber-glow to-transparent" />
          </div>

          {/* Crane Artwork */}
          <div className="relative overflow-hidden rounded-xl bg-obsidian-900 border border-white/[0.08]">
            <img
              src={imageSrc}
              alt="Official Gantry Crane Visual Motif - Industrial precision rig lifting an approved Spec into verified software"
              className="w-full h-auto object-cover contrast-[1.06] brightness-[0.98]"
              loading="eager"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,13,20,0.05) 0%, rgba(10,13,20,0) 45%, rgba(10,13,20,0.68) 100%)',
              }}
            />

            {/* Floating live factory rail inside artwork bottom */}
            <div className="absolute inset-x-3 bottom-3 rounded-lg border border-white/[0.12] bg-obsidian-950/85 backdrop-blur-md px-3 py-2 font-mono">
              <div className="flex items-center justify-between gap-1 text-[10px]">
                {FACTORY_STEPS.map((step, idx) => {
                  const isCurrent = idx === activeStep;
                  const isDone = idx < activeStep;
                  return (
                    <div key={step} className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors duration-200 ${
                          isCurrent
                            ? 'bg-amber-glow/20 text-amber-glow font-bold border border-amber-glow/40'
                            : isDone
                              ? 'text-emerald-400'
                              : 'text-slate-400'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isCurrent
                              ? 'bg-amber-glow'
                              : isDone
                                ? 'bg-emerald-400'
                                : 'bg-slate-600'
                          }`}
                        />
                        <span>{step}</span>
                      </span>
                      {idx < FACTORY_STEPS.length - 1 && (
                        <span aria-hidden="true" className="hidden sm:inline text-slate-600">
                          →
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Caption bar */}
          <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
            <div className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-glow shadow-[0_0_8px_rgba(255,153,0,0.9)]"></span>
              <span className="text-slate-200 font-semibold uppercase tracking-wide">
                {dict.craneTitle}
              </span>
            </div>
            <span className="text-amber-accent tabular-nums">{dict.craneLoad}</span>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
