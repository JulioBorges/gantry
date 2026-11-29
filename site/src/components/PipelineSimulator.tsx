import { useState, useEffect, type KeyboardEvent } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { translations, type Locale } from '../i18n/translations';
import { useLocale } from '../i18n/useLocale';

const STAGE_IDS = ['setup', 'plan', 'approve', 'implement', 'verify', 'handoff'] as const;

type StageId = (typeof STAGE_IDS)[number];

type TerminalLine = {
  type: 'info' | 'success' | 'warn' | 'dim';
  text: string;
};

interface StageData {
  id: StageId;
  index: number;
  number: string;
  name: string;
  deterministicScript: {
    description: string;
    invariants: string[];
  };
  agentRole: {
    name: string;
    model: string;
    responsibilities: string[];
    adversarial: boolean;
  };
  terminal: {
    prompt: string;
    command: string;
    lines: TerminalLine[];
    jsonEvent: Record<string, unknown>;
  };
}

const JSON_EVENTS: Record<StageId, Record<string, unknown>> = {
  setup: {
    event: 'setup.completed',
    repository: 'otp-service',
    policy: '.gantry/config.json',
    status: 'ready-for-planning',
    timestamp: '2026-09-17T18:00:00Z',
  },
  plan: {
    event: 'plan.ready-for-approval',
    spec: 'login-otp',
    issues: 3,
    waves: 2,
    status: 'awaiting-operator',
  },
  approve: {
    event: 'plan.approved',
    spec: 'login-otp',
    issues: ['login-otp#01', 'login-otp#02', 'login-otp#03'],
    status: 'ready-for-agent',
  },
  implement: {
    event: 'run.started',
    spec: 'login-otp',
    scope: 'all-approved-issues',
    status: 'implementing',
  },
  verify: {
    event: 'critic.accepted',
    spec: 'login-otp',
    issue: 'login-otp#02',
    role: 'critic',
    verdict: 'ACCEPTED',
    criteria: '5/5',
  },
  handoff: {
    event: 'run.finished',
    spec: 'login-otp',
    issues_done: 3,
    gates: 'passed',
    handoff: 'ready',
  },
};

function buildStages(locale: Locale): StageData[] {
  const dict = translations[locale]?.simulator ?? translations.en.simulator;

  return STAGE_IDS.map((id, index) => {
    const stage = dict.stages[id];
    return {
      id,
      index,
      number: String(index + 1).padStart(2, '0'),
      name: stage.name,
      deterministicScript: {
        description: stage.scriptDescription,
        invariants: stage.scriptInvariants,
      },
      agentRole: {
        name: stage.agentName,
        model: stage.agentModel,
        responsibilities: stage.agentResponsibilities,
        adversarial: id === 'verify',
      },
      terminal: {
        prompt: stage.terminalPrompt,
        command: stage.terminalCommand,
        lines: stage.terminalLines,
        jsonEvent: JSON_EVENTS[id],
      },
    };
  });
}

export function PipelineSimulator() {
  const locale = useLocale();
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  const stages = buildStages(locale);
  const activeStage = stages[activeStageIndex] ?? stages[0];
  const dict = translations[locale]?.simulator ?? translations.en.simulator;

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setHasInteracted(true);
      setActiveStageIndex((prev) => (prev + 1) % stages.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, stages.length]);

  const selectStage = (nextIdx: number) => {
    setIsAutoPlaying(false);
    if (nextIdx === activeStageIndex) return;
    setDirection(nextIdx > activeStageIndex ? 1 : -1);
    setHasInteracted(true);
    setActiveStageIndex(nextIdx);
  };

  // Keyboard navigation for accessibility and rapid exploration
  const handleTabKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      const nextIdx = index < stages.length - 1 ? index + 1 : 0;
      selectStage(nextIdx);
      document.getElementById(`stage-tab-${stages[nextIdx].id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      const prevIdx = index > 0 ? index - 1 : stages.length - 1;
      selectStage(prevIdx);
      document.getElementById(`stage-tab-${stages[prevIdx].id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      selectStage(0);
      document.getElementById(`stage-tab-${stages[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      const lastIdx = stages.length - 1;
      selectStage(lastIdx);
      document.getElementById(`stage-tab-${stages[lastIdx].id}`)?.focus();
    }
  };

  const handleNext = () => {
    if (activeStageIndex < stages.length - 1) {
      selectStage(activeStageIndex + 1);
    }
  };

  const handlePrev = () => {
    if (activeStageIndex > 0) {
      selectStage(activeStageIndex - 1);
    }
  };

  const progressRatio = (activeStageIndex + 1) / stages.length;
  const stageAnimClass = hasInteracted
    ? direction === 1
      ? 'stage-enter-forward'
      : 'stage-enter-backward'
    : '';

  return (
    <MotionConfig reducedMotion="user">
    <div
      data-testid="pipeline-simulator"
      className="surface-panel rounded-2xl overflow-hidden"
    >
      {/* Top telemetry bar */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-5 py-3.5 bg-obsidian-950/80 text-xs font-mono">
        <div className="flex items-center space-x-2.5">
          <span className="w-2 h-2 rounded-full bg-amber-glow shadow-[0_0_8px_rgba(255,153,0,0.75)]"></span>
          <span className="font-semibold tracking-wider text-slate-100 uppercase">
            {dict.headerTitle}
          </span>
        </div>
        <div className="flex items-center space-x-2.5 text-[11px] text-slate-400">
          <button
            type="button"
            data-testid="simulator-autoplay-btn"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            className={`pressable inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-semibold uppercase tracking-wider cursor-pointer ${
              isAutoPlaying
                ? 'bg-amber-glow/15 border-amber-glow/50 text-amber-glow'
                : 'bg-white/[0.04] border-white/[0.12] text-slate-300 hover:border-amber-glow/40 hover:text-amber-glow'
            }`}
          >
            <span aria-hidden="true">{isAutoPlaying ? '❚❚' : '▶'}</span>
            <span>{isAutoPlaying ? (locale === 'pt-br' ? 'PAUSAR' : 'PAUSE') : (locale === 'pt-br' ? 'VER AO VIVO' : 'AUTO-PLAY')}</span>
          </button>
          <span>{dict.progressLabel}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-amber-accent font-semibold tabular-nums">
            {dict.stageLabel} {activeStage.number} / {dict.ofStages}
          </span>
        </div>

        {/* Continuous progress rail (GPU scaleX only) */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.04]">
          <div
            className="h-full w-full bg-gradient-to-r from-amber-glow/80 to-amber-accent origin-left transition-transform duration-300"
            style={{
              transitionTimingFunction: 'var(--ease-out)',
              transform: `scaleX(${progressRatio})`,
            }}
          />
        </div>
      </div>

      {/* Stage Selector Bar (Indicators: Completed, Active, Pending) */}
      <div
        role="tablist"
        aria-label="Gantry SDLC Pipeline Stages"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b border-white/[0.08] bg-obsidian-950/50 text-xs font-mono"
      >
        {stages.map((stage, idx) => {
          const isActive = idx === activeStageIndex;
          const isCompleted = idx < activeStageIndex;

          let statusBadge = dict.statusPending;
          let statusBadgeClass = 'text-slate-400 bg-white/[0.03] border-white/[0.08]';

          if (isActive) {
            statusBadge = dict.statusActive;
            statusBadgeClass = 'text-amber-glow bg-amber-glow/12 border-amber-glow/45 font-semibold';
          } else if (isCompleted) {
            statusBadge = dict.statusVerified;
            statusBadgeClass = 'text-emerald-400 bg-emerald-950/50 border-emerald-700/50';
          }

          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              id={`stage-tab-${stage.id}`}
              aria-selected={isActive}
              aria-controls={`stage-panel-${stage.id}`}
              data-testid={`stage-tab-${stage.id}`}
              data-active={isActive ? 'true' : 'false'}
              data-status={isActive ? 'active' : isCompleted ? 'completed' : 'pending'}
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              onClick={() => selectStage(idx)}
              className={`pressable p-3.5 text-left cursor-pointer border-r border-b lg:border-b-0 border-white/[0.07] relative group flex flex-col justify-between min-h-[82px] focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow ${
                isActive
                  ? 'bg-obsidian-850/95 text-slate-50'
                  : isCompleted
                    ? 'bg-obsidian-950/80 text-slate-300 hover:bg-obsidian-900/90'
                    : 'bg-obsidian-950/35 text-slate-400 hover:text-slate-200 hover:bg-obsidian-900/60'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="simulator-active-bar"
                  aria-hidden="true"
                  transition={{ type: 'spring', duration: 0.36, bounce: 0.14 }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-amber-glow shadow-[0_0_10px_rgba(255,153,0,0.75)]"
                />
              )}

              <div className="flex items-center justify-between w-full mb-1.5 gap-1">
                <span
                  className={`text-[11px] font-semibold tabular-nums ${
                    isActive ? 'text-amber-glow' : isCompleted ? 'text-emerald-400/90' : 'text-slate-400'
                  }`}
                >
                  {dict.stageLabel} {stage.number}
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded border uppercase tracking-wide ${statusBadgeClass}`}>
                  {statusBadge}
                </span>
              </div>
              <div
                className={`text-xs font-sans font-semibold leading-snug transition-colors duration-150 ${
                  isActive ? 'text-slate-50' : 'text-slate-300/80 group-hover:text-slate-100'
                }`}
              >
                {stage.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Simulator Content Grid (Split: Script/Agent Rules vs Console Terminal) */}
      <div
        id={`stage-panel-${activeStage.id}`}
        role="tabpanel"
        aria-labelledby={`stage-tab-${activeStage.id}`}
        className="grid grid-cols-1 lg:grid-cols-12 gap-0"
      >
        {/* Left Column: Skill guarantees & Agent Role Contract */}
        <div
          key={`left-${activeStage.id}`}
          className={`lg:col-span-6 p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-white/[0.08] space-y-6 ${stageAnimClass}`}
        >
          {/* Header & Description */}
          <div>
            <div className="flex items-center space-x-2 text-[11px] font-mono text-amber-accent mb-2 tabular-nums">
              <span>{dict.phaseDetails} {activeStage.number}</span>
              <span className="text-slate-600">//</span>
              <span className="uppercase tracking-wider">{activeStage.id}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-50">
              {activeStage.name}
            </h3>
            <p className="text-sm text-slate-300/90 mt-2 leading-relaxed prose-measure">
              {activeStage.deterministicScript.description}
            </p>
          </div>

          {/* Section A: Recommended skill invocation and deterministic guarantees */}
          <div className="rounded-xl border border-white/[0.08] bg-obsidian-950/75 p-4 sm:p-5 space-y-3.5 font-mono">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
              <span className="text-xs font-semibold text-amber-glow uppercase tracking-wider flex items-center space-x-2">
                <span aria-hidden="true">⚙</span>
                <span>{dict.scriptInvariantsTitle}</span>
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">{dict.interfaceLabel}</span>
            </div>

            <div className="text-xs space-y-1.5">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                {dict.invocationLabel}
              </span>
              <code
                tabIndex={0}
                role="region"
                aria-label="Recommended Gantry skill invocation"
                className="text-amber-accent bg-obsidian-900/95 border border-white/[0.08] rounded-md px-3 py-2 block text-xs whitespace-pre-wrap break-words focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow"
              >
                {activeStage.terminal.command}
              </code>
            </div>

            <ul className="space-y-2 text-xs text-slate-300 pt-1 font-sans">
              {activeStage.deterministicScript.invariants.map((inv, idx) => (
                <li key={idx} className="flex items-start space-x-2.5">
                  <span className="text-amber-glow font-mono text-[10px] mt-1" aria-hidden="true">
                    ■
                  </span>
                  <span className="leading-relaxed">{inv}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Section B: Agent Role & Adversarial Guard */}
          <div className="rounded-xl border border-white/[0.08] bg-obsidian-950/75 p-4 sm:p-5 space-y-3.5 font-mono">
            <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
              <span className="text-xs font-semibold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${
                    activeStage.agentRole.adversarial ? 'bg-red-400' : 'bg-amber-glow'
                  }`}
                ></span>
                <span>
                  {dict.agentRoleTitle}: {activeStage.agentRole.name.toUpperCase()}
                </span>
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-semibold shrink-0 ${
                  activeStage.agentRole.adversarial
                    ? 'text-red-300 bg-red-950/60 border-red-700/70'
                    : 'text-amber-glow bg-amber-glow/10 border-amber-glow/35'
                }`}
              >
                {activeStage.agentRole.adversarial ? dict.adversarialBadge : dict.cooperativeBadge}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase mr-2">{dict.modelLabel}</span>
                <span className="text-slate-100 font-semibold">{activeStage.agentRole.model}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-sans">
                {activeStage.agentRole.adversarial
                  ? dict.agentAsideAdversarial
                  : dict.agentAsideCooperative}
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                {dict.responsibilitiesLabel}
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300 font-sans">
                {activeStage.agentRole.responsibilities.map((resp, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-amber-accent font-mono" aria-hidden="true">
                      ›
                    </span>
                    <span className="leading-relaxed">{resp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Console / Terminal Output & Structured Runlog Preview */}
        <div className="lg:col-span-6 bg-obsidian-950/95 flex flex-col justify-between font-mono">
          {/* Terminal Title Bar */}
          <div className="border-b border-white/[0.08] px-5 py-3 bg-obsidian-900/70 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="text-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                {dict.terminalStreamTitle}
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              {dict.terminalExecTag}
            </span>
          </div>

          {/* Terminal Command Stream */}
          <div
            key={`term-${activeStage.id}`}
            data-testid="terminal-stream"
            tabIndex={0}
            aria-label="Simulated Terminal Output"
            className={`p-5 space-y-2.5 text-xs overflow-y-auto max-h-[320px] sm:max-h-[380px] bg-obsidian-950 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow ${stageAnimClass}`}
          >
            {/* Shell Prompt & Command */}
            <div className="flex items-start space-x-2 text-slate-200 pb-3 border-b border-white/[0.07]">
              <span className="text-amber-glow font-bold select-none shrink-0">
                {activeStage.terminal.prompt}
              </span>
              <code className="text-slate-50 font-semibold break-words">
                {activeStage.terminal.command}
              </code>
            </div>

            {/* Execution Lines */}
            <div className="space-y-1.5 pt-1 font-mono">
              {activeStage.terminal.lines.map((line, idx) => {
                let colorClass = 'text-slate-400';
                if (line.type === 'success') colorClass = 'text-emerald-400';
                if (line.type === 'warn') colorClass = 'text-amber-glow font-semibold';
                if (line.type === 'info') colorClass = 'text-slate-200';
                if (line.type === 'dim') colorClass = 'text-slate-400';

                return (
                  <div
                    key={`${activeStage.id}-${idx}`}
                    className={`leading-relaxed ${colorClass} ${hasInteracted ? 'terminal-line-enter' : ''}`}
                    style={hasInteracted ? { animationDelay: `${Math.min(idx * 32, 140)}ms` } : undefined}
                  >
                    {line.text}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Structured Event Log Output Panel (RFC 6901 / Runlog JSON preview) */}
          <div className="border-t border-white/[0.08] p-5 bg-obsidian-900/45">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2.5">
              <span className="uppercase text-amber-accent font-semibold tracking-wider">
                {dict.jsonLogTitle}
              </span>
              <span className="text-slate-400 font-mono text-[10px]">APPEND-ONLY // SNAPSHOT</span>
            </div>
            <pre
              data-testid="json-event-log"
              tabIndex={0}
              role="region"
              aria-label="JSON Event Log"
              className="rounded-lg bg-obsidian-950 border border-white/[0.08] p-3.5 text-[11px] text-slate-300 overflow-x-auto font-mono leading-relaxed max-h-32 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow"
            >
              {JSON.stringify(activeStage.terminal.jsonEvent, null, 2)}
            </pre>
          </div>

          {/* Stepper Navigation Footer */}
          <div className="border-t border-white/[0.08] px-5 py-4 bg-obsidian-950/90 flex items-center justify-between gap-4">
            <button
              type="button"
              data-testid="prev-stage-btn"
              onClick={handlePrev}
              disabled={activeStageIndex === 0}
              className={`pressable px-3.5 py-2 rounded-md text-xs font-mono uppercase font-semibold border flex items-center space-x-1.5 ${
                activeStageIndex === 0
                  ? 'opacity-40 cursor-not-allowed border-white/[0.07] text-slate-400'
                  : 'border-white/[0.12] hover:border-amber-glow/60 text-slate-200 hover:text-amber-glow bg-white/[0.04] cursor-pointer'
              }`}
            >
              <span aria-hidden="true">←</span>
              <span>{dict.prevStageBtn}</span>
            </button>

            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              {dict.stageLabel} {activeStage.number} {dict.ofWord} {dict.ofStages}
            </div>

            <button
              type="button"
              data-testid="next-stage-btn"
              onClick={handleNext}
              disabled={activeStageIndex === stages.length - 1}
              className={`pressable px-3.5 py-2 rounded-md text-xs font-mono uppercase font-semibold border flex items-center space-x-1.5 ${
                activeStageIndex === stages.length - 1
                  ? 'opacity-40 cursor-not-allowed border-white/[0.07] text-slate-400'
                  : 'border-amber-glow/60 bg-amber-glow/12 text-amber-glow hover:bg-amber-glow hover:text-obsidian-950 cursor-pointer'
              }`}
            >
              <span>{dict.nextStageBtn}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    </MotionConfig>
  );
}
