import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertTriangle, Info, Moon, Sun, XCircle } from 'lucide-react';
import {
  NEUTRAL_BRAND_LAYERS,
  SEMANTIC_TOKENS,
  TENANT_ACCENT_PRESETS,
  computeTenantPalette,
  getContrastRatio
} from '../theme/tokens';
import { useTheme } from '../context/ThemeContext';
import { VIDYUT_COPY } from '../data/marketingContent';

export const DesignTokensPage: React.FC = () => {
  const { isLight, toggleTheme, tenantAccentId, tenantPalette, setTenantAccent } = useTheme();
  const wordmarkSrc = isLight ? '/vidyut-wordmark.png' : '/vidyut-wordmark-white.png';

  const layerGroups = [
    {
      data: NEUTRAL_BRAND_LAYERS.marketingDark,
      bgRef: '#111315'
    },
    {
      data: NEUTRAL_BRAND_LAYERS.marketingLight,
      bgRef: '#F4F0E7'
    },
    {
      data: NEUTRAL_BRAND_LAYERS.portalLight,
      bgRef: '#F6F7F9'
    },
    {
      data: NEUTRAL_BRAND_LAYERS.portalDark,
      bgRef: '#0B1528'
    }
  ];

  const getSemanticIcon = (id: string) => {
    switch (id) {
      case 'success':
        return CheckCircle2;
      case 'danger':
        return XCircle;
      case 'warning':
        return AlertTriangle;
      default:
        return Info;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--mkt-bg)] text-[var(--mkt-text)] font-sans antialiased transition-colors">
      <header className="sticky top-0 z-30 border-b border-[var(--mkt-border)] bg-[var(--mkt-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-10">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center rounded-lg py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
            >
              <img src={wordmarkSrc} alt="VIDYUT" width={556} height={132} className="h-5 sm:h-6 w-auto object-contain" />
            </Link>
            <span className="hidden sm:inline-block border-l border-[var(--mkt-border)] pl-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
              3-Layer Color System
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-text)] hover:border-[#F0A928] transition-colors"
            >
              {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              <span>{isLight ? 'Light' : 'Dark'}</span>
            </button>
            <Link
              to="/overview"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-text)] hover:border-[#F0A928] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Overview</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10 py-14 space-y-16">
        {/* Page Heading */}
        <div className="border-b border-[var(--mkt-border)] pb-10">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
            VIDYUT DESIGN TOKENS
          </p>
          <h1 className="mt-3 font-sora text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[var(--mkt-text)]">
            Three-Layer Color Architecture
          </h1>
          <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-[var(--mkt-muted)]">
            Layer 1 defines Graphite/Ivory marketing neutrals and Slate/Navy portal neutrals. Layer 2 isolates per-school branding into CSS custom properties with runtime WCAG AA contrast checking. Layer 3 fixes semantic status tokens across every theme.
          </p>
        </div>

        {/* LAYER 1 */}
        <section aria-labelledby="layer1-heading" className="space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
              LAYER 01
            </p>
            <h2 id="layer1-heading" className="mt-1 font-sora text-2xl sm:text-3xl font-semibold">
              Neutral &amp; Brand Surfaces
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {layerGroups.map((group) => (
              <div
                key={group.data.name}
                className="rounded-2xl border border-[var(--mkt-border)] bg-[var(--mkt-surface)] p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--mkt-border)] pb-3">
                  <h3 className="font-sora text-lg font-semibold">{group.data.name}</h3>
                  <span className="font-mono text-[11px] text-[var(--mkt-muted)]">
                    Base {group.bgRef}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {group.data.tokens.map((tok) => {
                    const contrastVsBg = getContrastRatio(tok.hex, group.bgRef);
                    return (
                      <div
                        key={tok.label}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-8 w-8 rounded-lg border border-black/15 shrink-0"
                            style={{ backgroundColor: tok.hex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold truncate">{tok.label}</p>
                            <p className="font-mono text-[11px] text-[var(--mkt-muted)] truncate">
                              {tok.cssVar}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-[11px]">{tok.hex}</p>
                          <p className="font-mono text-[10px] text-[var(--mkt-muted)]">
                            {contrastVsBg}:1
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* LAYER 2 */}
        <section aria-labelledby="layer2-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                LAYER 02
              </p>
              <h2 id="layer2-heading" className="mt-1 font-sora text-2xl sm:text-3xl font-semibold">
                Tenant Accent Presets (Portal Scoped)
              </h2>
              <p className="mt-1.5 text-sm text-[var(--mkt-muted)]">
                Click any preset to preview `--tenant-accent` and verified `--tenant-on-accent` contrast across both Dark and Light portal surfaces.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-4 py-2 font-mono text-xs">
              Active Preset: <span className="font-semibold text-[var(--mkt-amber-text)]">{tenantPalette.name}</span> ({tenantPalette.accent} · {tenantPalette.onAccentContrast}:1)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TENANT_ACCENT_PRESETS.map((preset) => {
              const lightCalc = computeTenantPalette(preset.id, 'light');
              const darkCalc = computeTenantPalette(preset.id, 'dark');
              const selected = tenantAccentId === preset.id;

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setTenantAccent(preset.id)}
                  aria-pressed={selected}
                  className={`rounded-2xl border p-5 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928] ${
                    selected
                      ? 'border-[#F0A928] bg-[var(--mkt-surface)] ring-1 ring-[#F0A928]'
                      : 'border-[var(--mkt-border)] bg-[var(--mkt-surface)] hover:border-[#F0A928]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-sora text-base font-semibold">{preset.name}</h3>
                      <p className="mt-0.5 text-xs text-[var(--mkt-muted)]">{preset.description}</p>
                    </div>
                    <span
                      className="h-7 w-7 rounded-lg border border-black/20 shrink-0"
                      style={{ backgroundColor: preset.hex }}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="rounded-lg border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] p-2.5 space-y-1.5">
                      <span className="text-[10px] uppercase text-[var(--mkt-muted)] block">
                        Light Portal
                      </span>
                      <span
                        className="inline-block rounded px-2 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: lightCalc.accent, color: lightCalc.onAccent }}
                      >
                        {lightCalc.accent}
                      </span>
                      <p className="text-[10px] text-[var(--mkt-muted)]">
                        {lightCalc.onAccent} · {lightCalc.onAccentContrast}:1
                      </p>
                    </div>

                    <div className="rounded-lg border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] p-2.5 space-y-1.5">
                      <span className="text-[10px] uppercase text-[var(--mkt-muted)] block">
                        Dark Portal
                      </span>
                      <span
                        className="inline-block rounded px-2 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: darkCalc.accent, color: darkCalc.onAccent }}
                      >
                        {darkCalc.accent}
                      </span>
                      <p className="text-[10px] text-[var(--mkt-muted)]">
                        {darkCalc.onAccent} · {darkCalc.onAccentContrast}:1
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* LAYER 3 */}
        <section aria-labelledby="layer3-heading" className="space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
              LAYER 03
            </p>
            <h2 id="layer3-heading" className="mt-1 font-sora text-2xl sm:text-3xl font-semibold">
              Semantic Layer (Fixed Status Tokens)
            </h2>
            <p className="mt-1.5 text-sm text-[var(--mkt-muted)]">
              Status colors remain constant regardless of tenant accent and are always paired with icons or explicit labels.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SEMANTIC_TOKENS.map((sem) => {
              const Icon = getSemanticIcon(sem.id);
              return (
                <div
                  key={sem.id}
                  className="rounded-2xl border border-[var(--mkt-border)] bg-[var(--mkt-surface)] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold"
                      style={{
                        backgroundColor: `var(--sem-${sem.id}-soft)`,
                        color: `var(--sem-${sem.id}-text)`
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{sem.label}</span>
                    </span>
                    <span className="font-mono text-xs text-[var(--mkt-muted)]">{sem.hex}</span>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--mkt-muted)]">{sem.cssVar}</p>
                  <p className="text-xs leading-relaxed text-[var(--mkt-muted)]">{sem.usage}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--mkt-border)] bg-[var(--mkt-surface-2)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 sm:px-6 lg:px-10 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
          <span>&copy; {new Date().getFullYear()} VIDYUT · {VIDYUT_COPY.attribution}</span>
          <div className="flex items-center gap-5">
            <Link to="/" className="hover:text-[var(--mkt-text)]">Cinematic View</Link>
            <Link to="/overview" className="hover:text-[var(--mkt-text)]">Clean View</Link>
            <Link to="/book-demo" className="hover:text-[var(--mkt-text)]">Book a Demo</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DesignTokensPage;
