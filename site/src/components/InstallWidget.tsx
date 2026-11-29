import { useState, useRef, useEffect } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { translations } from '../i18n/translations';
import { useLocale } from '../i18n/useLocale';

type HarnessId = 'claude' | 'opencode' | 'codex' | 'antigravity' | 'cursor';

interface HarnessConfig {
  id: HarnessId;
  name: string;
  command: string;
  altCommand?: string;
  tier: 'Reference' | 'Supported' | 'Compatible';
}

const HARNESSES: HarnessConfig[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    command: 'npx skills add JulioBorges/gantry',
    altCommand: 'npx @julioborges/gantry setup --harness claude',
    tier: 'Reference',
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    command: 'npx skills add JulioBorges/gantry',
    altCommand: 'npx @julioborges/gantry setup --harness opencode',
    tier: 'Compatible',
  },
  {
    id: 'codex',
    name: 'Codex',
    command: 'npx skills add JulioBorges/gantry',
    altCommand: 'npx @julioborges/gantry setup --harness codex',
    tier: 'Supported',
  },
  {
    id: 'antigravity',
    name: 'Gemini / Antigravity',
    command: 'npx skills add JulioBorges/gantry',
    altCommand: 'npx @julioborges/gantry setup --harness antigravity',
    tier: 'Supported',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    command: 'npx skills add JulioBorges/gantry',
    altCommand: 'npx @julioborges/gantry setup --harness cursor',
    tier: 'Compatible',
  },
];

export function InstallWidget() {
  const [selectedHarnessId, setSelectedHarnessId] = useState<HarnessId>('claude');
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);
  const locale = useLocale();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const activeHarness = HARNESSES.find((h) => h.id === selectedHarnessId) ?? HARNESSES[0];
  const dict = translations[locale]?.install ?? translations.en.install;
  const description = dict.harnessDescriptions[activeHarness.id];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeHarness.command);
    } catch {
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const tierPillClass =
    activeHarness.tier === 'Reference'
      ? 'bg-amber-glow/12 border-amber-glow/40 text-amber-glow'
      : activeHarness.tier === 'Supported'
        ? 'bg-amber-accent/10 border-amber-accent/35 text-amber-accent'
        : 'bg-white/[0.04] border-white/[0.12] text-slate-300';

  return (
    <MotionConfig reducedMotion="user">
    <div
      data-testid="install-widget"
      className="rounded-xl border border-white/[0.11] bg-obsidian-950/90 overflow-hidden shadow-card"
    >
      {/* Widget Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-2.5 bg-white/[0.02] text-xs">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-amber-glow"></span>
          <span className="font-mono uppercase tracking-wider text-slate-300 font-semibold text-[11px]">
            {dict.quickInstallTitle}
          </span>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[11px]">
          <span className={`px-2 py-0.5 rounded-full border font-semibold ${tierPillClass}`}>
            TIER: {activeHarness.tier.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Harness Tabs */}
      <div
        role="tablist"
        aria-label="Target Coding Harness"
        className="flex overflow-x-auto border-b border-white/[0.07] bg-obsidian-900/70 text-xs font-mono"
      >
        {HARNESSES.map((harness) => {
          const isSelected = harness.id === selectedHarnessId;
          return (
            <button
              key={harness.id}
              type="button"
              role="tab"
              id={`tab-${harness.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${harness.id}`}
              data-testid={`tab-${harness.id}`}
              onClick={() => setSelectedHarnessId(harness.id)}
              className={`pressable relative flex-1 min-w-[116px] px-3.5 py-2.5 text-center cursor-pointer flex items-center justify-center whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow ${
                isSelected
                  ? 'text-amber-glow bg-obsidian-850/90 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
              }`}
            >
              <span className="relative z-10">{harness.name}</span>
              {isSelected && (
                <motion.span
                  layoutId="install-active-tab"
                  aria-hidden="true"
                  transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-amber-glow shadow-[0_0_8px_rgba(255,153,0,0.6)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Command Display & Copy Action */}
      <div
        id={`panel-${activeHarness.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeHarness.id}`}
        className="p-4 space-y-3 font-mono"
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-lg bg-obsidian-900/90 border border-white/[0.08] p-3">
          <div
            tabIndex={0}
            role="region"
            aria-label="Installation command"
            className="flex items-center space-x-2.5 text-xs sm:text-sm text-slate-200 overflow-x-auto focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow"
          >
            <span className="text-amber-glow select-none font-bold">$</span>
            <code data-testid="install-command" className="text-slate-50 font-semibold whitespace-nowrap">
              {activeHarness.command}
            </code>
          </div>

          <button
            type="button"
            data-testid="copy-btn"
            onClick={handleCopy}
            className={`pressable px-4 py-2 rounded-md text-xs font-mono font-semibold tracking-wider uppercase flex items-center justify-center space-x-1.5 border cursor-pointer shrink-0 min-w-[104px] ${
              copied
                ? 'bg-amber-glow text-obsidian-950 border-amber-glow shadow-amber-glow'
                : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-100 hover:text-amber-glow border-white/[0.12] hover:border-amber-accent/50'
            }`}
          >
            <span
              key={copied ? 'copied' : 'copy'}
              className="animate-state-swap inline-flex items-center space-x-1.5"
            >
              {copied ? (
                <>
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{dict.copied}</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-3.5 h-3.5 text-amber-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                    />
                  </svg>
                  <span>{dict.copy}</span>
                </>
              )}
            </span>
          </button>
        </div>

        {/* Harness Context & Flags */}
        <div className="flex flex-col gap-2 text-[11px] text-slate-400">
          <span className="font-sans text-xs text-slate-300/90 leading-relaxed">{description}</span>
          <div className="text-slate-400 font-mono flex flex-wrap items-center gap-1.5">
            <span>{dict.altSetupLabel}</span>
            <code className="text-slate-200 bg-white/[0.04] border border-white/[0.08] px-1.5 py-0.5 rounded break-all">
              {activeHarness.altCommand}
            </code>
          </div>
        </div>
      </div>
    </div>
    </MotionConfig>
  );
}
