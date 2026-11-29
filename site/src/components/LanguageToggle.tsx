import { setStoredLocale } from '../i18n/client';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/translations';

export function LanguageToggle() {
  const locale = useLocale();

  const handleSelect = (newLocale: Locale) => {
    if (newLocale !== locale) {
      setStoredLocale(newLocale);
    }
  };

  return (
    <div
      data-testid="language-toggle"
      className="relative shrink-0 inline-grid grid-cols-2 items-center rounded-md border border-white/[0.1] bg-obsidian-950/90 p-0.5 font-mono text-[11px] sm:text-xs"
      role="group"
      aria-label="Language selector"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[4px] bg-obsidian-800 border border-amber-glow/40 shadow-sm transition-transform duration-200"
        style={{
          transitionTimingFunction: 'var(--ease-out)',
          transform: locale === 'pt-br' ? 'translateX(100%)' : 'translateX(0%)',
        }}
      />

      <button
        type="button"
        data-testid="lang-btn-en"
        data-active={locale === 'en' ? 'true' : 'false'}
        onClick={() => handleSelect('en')}
        className={`relative z-10 px-2 sm:px-2.5 py-0.5 rounded-[4px] uppercase font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow cursor-pointer ${
          locale === 'en' ? 'text-amber-glow' : 'text-slate-400 hover:text-slate-200'
        }`}
        aria-pressed={locale === 'en'}
      >
        EN
      </button>

      <button
        type="button"
        data-testid="lang-btn-pt"
        data-active={locale === 'pt-br' ? 'true' : 'false'}
        onClick={() => handleSelect('pt-br')}
        className={`relative z-10 px-2 sm:px-2.5 py-0.5 rounded-[4px] uppercase font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-glow cursor-pointer ${
          locale === 'pt-br' ? 'text-amber-glow' : 'text-slate-400 hover:text-slate-200'
        }`}
        aria-pressed={locale === 'pt-br'}
      >
        PT
      </button>
    </div>
  );
}
