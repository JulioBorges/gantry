import { useState, useRef, useEffect } from 'react';
import { translations } from '../i18n/translations';
import { useLocale } from '../i18n/useLocale';

const INSTALL_CMD = 'npx skills add JulioBorges/gantry';

export function ClosingCta() {
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const dict = translations[locale]?.cta ?? translations.en.cta;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
    } catch {
      return;
    }
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      data-testid="closing-cta-section"
      className="relative surface-panel rounded-2xl p-8 sm:p-12 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-0 w-[440px] h-[440px] rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(255,153,0,0.14) 0%, rgba(255,153,0,0.04) 42%, transparent 72%)',
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-amber-glow font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-glow"></span>
            <span>{dict.closingKicker}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-bold text-slate-50 tracking-tight leading-tight">
            {dict.closingTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-300/90 leading-relaxed prose-measure">
            {dict.closingDesc}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 shrink-0 lg:min-w-[300px]">
          <button
            type="button"
            data-testid="closing-copy-btn"
            onClick={handleCopy}
            className={`pressable px-5 py-3 rounded-lg font-display font-semibold text-sm flex items-center justify-center gap-2 border cursor-pointer ${
              copied
                ? 'bg-emerald-400 text-obsidian-950 border-emerald-300'
                : 'bg-amber-glow hover:bg-amber-accent text-obsidian-950 border-amber-glow shadow-amber-glow'
            }`}
          >
            <span key={copied ? 'copied' : 'idle'} className="animate-state-swap inline-flex items-center gap-2">
              <span>{copied ? dict.copiedShort : dict.closingPrimary}</span>
              <span aria-hidden="true">{copied ? '✓' : '⌘'}</span>
            </span>
          </button>

          <a
            href="https://github.com/JulioBorges/gantry"
            target="_blank"
            rel="noopener noreferrer"
            className="pressable px-5 py-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.12] hover:border-white/[0.22] text-slate-100 font-display font-medium text-sm inline-flex items-center justify-center gap-2"
          >
            <span>{dict.closingSecondary}</span>
            <span className="text-amber-glow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
