export interface TenantAccentPreset {
  id: string;
  name: string;
  hex: string;
  description: string;
}

export interface ComputedTenantPalette {
  id: string;
  name: string;
  accent: string;
  hover: string;
  soft: string;
  ring: string;
  onAccent: '#FFFFFF' | '#0F172A';
  onAccentContrast: number;
  adjustedForContrast: boolean;
}

export const DEFAULT_LIGHT_ACCENT = '#08645e';
export const DEFAULT_DARK_ACCENT = '#ffca76';

export const TENANT_ACCENT_PRESETS: TenantAccentPreset[] = [
  { id: 'default', name: 'Vidyut (Default)', hex: DEFAULT_LIGHT_ACCENT, description: 'Deep teal by day, warm gold by night' },
  { id: 'blue', name: 'Royal Blue', hex: '#2563EB', description: 'Classic school blue' },
  { id: 'indigo', name: 'Indigo', hex: '#4F46E5', description: 'Crisp academic indigo' },
  { id: 'teal', name: 'Teal', hex: '#0D9488', description: 'Calm institutional teal' },
  { id: 'emerald', name: 'Emerald', hex: '#059669', description: 'Fresh campus green' },
  { id: 'crimson', name: 'Crimson', hex: '#BE123C', description: 'Traditional crest red' },
  { id: 'violet', name: 'Violet', hex: '#7C3AED', description: 'Modern studio violet' },
  { id: 'saffron', name: 'Saffron', hex: '#EA580C', description: 'Warm heritage orange' },
  { id: 'navy', name: 'Navy', hex: '#1E3A8A', description: 'Formal collegiate navy' },
  { id: 'slate', name: 'Slate', hex: '#334155', description: 'Monochrome slate steel' }
];

export const SEMANTIC_TOKENS = [
  {
    id: 'success',
    label: 'Success',
    cssVar: '--sem-success',
    softCssVar: '--sem-success-soft',
    hex: '#16A34A',
    softHex: 'rgba(22, 163, 74, 0.12)',
    usage: 'Paid balances, attendance marked, verified saves (always paired with Check icon/label).'
  },
  {
    id: 'danger',
    label: 'Danger',
    cssVar: '--sem-danger',
    softCssVar: '--sem-danger-soft',
    hex: '#DC2626',
    softHex: 'rgba(220, 38, 38, 0.12)',
    usage: 'Validation errors, overdue alerts, destructive confirmations (paired with Alert icon/label).'
  },
  {
    id: 'warning',
    label: 'Warning',
    cssVar: '--sem-warning',
    softCssVar: '--sem-warning-soft',
    hex: '#D97706',
    softHex: 'rgba(217, 119, 6, 0.12)',
    usage: 'Pending dues, partial payments, late arrival notices (paired with Clock/Warning label).'
  },
  {
    id: 'info',
    label: 'Info',
    cssVar: '--sem-info',
    softCssVar: '--sem-info-soft',
    hex: '#0EA5E9',
    softHex: 'rgba(14, 165, 233, 0.12)',
    usage: 'System notices, SMS dispatch status, analytical tips (paired with Info/Sparkles label).'
  }
] as const;

export const NEUTRAL_BRAND_LAYERS = {
  marketingDark: {
    name: 'Marketing Dark (Default)',
    tokens: [
      { label: 'bg', cssVar: '--mkt-bg', hex: '#111315' },
      { label: 'surface', cssVar: '--mkt-surface', hex: '#191C1F' },
      { label: 'surface-2', cssVar: '--mkt-surface-2', hex: '#22262A' },
      { label: 'border', cssVar: '--mkt-border', hex: '#34383A' },
      { label: 'text', cssVar: '--mkt-text', hex: '#F4F0E7' },
      { label: 'muted', cssVar: '--mkt-muted', hex: '#A6A7A3' },
      { label: 'brand', cssVar: '--mkt-brand', hex: '#F0A928' },
      { label: 'brand-hover', cssVar: '--mkt-brand-hover', hex: '#FFBE45' }
    ]
  },
  marketingLight: {
    name: 'Marketing Light (Ivory)',
    tokens: [
      { label: 'bg', cssVar: '--mkt-bg', hex: '#F4F0E7' },
      { label: 'surface', cssVar: '--mkt-surface', hex: '#FFFFFF' },
      { label: 'border', cssVar: '--mkt-border', hex: '#D9D4C6' },
      { label: 'text', cssVar: '--mkt-text', hex: '#111315' },
      { label: 'muted', cssVar: '--mkt-muted', hex: '#5E605C' },
      { label: 'amber-text', cssVar: '--mkt-amber-text', hex: '#8A5A00' }
    ]
  },
  portalLight: {
    name: 'App Portals Light',
    tokens: [
      { label: 'bg', cssVar: '--portal-bg', hex: '#f3f5f1' },
      { label: 'surface', cssVar: '--portal-surface', hex: '#FFFFFF' },
      { label: 'border', cssVar: '--portal-border', hex: '#dce4de' },
      { label: 'text', cssVar: '--portal-text', hex: '#142f30' },
      { label: 'muted', cssVar: '--portal-muted', hex: '#586e6d' }
    ]
  },
  portalDark: {
    name: 'App Portals Dark',
    tokens: [
      { label: 'bg', cssVar: '--portal-bg', hex: '#091a1d' },
      { label: 'surface', cssVar: '--portal-surface', hex: '#102629' },
      { label: 'border', cssVar: '--portal-border', hex: '#243d40' },
      { label: 'text', cssVar: '--portal-text', hex: '#f7f6ed' },
      { label: 'muted', cssVar: '--portal-muted', hex: '#a4baba' }
    ]
  }
} as const;

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

function mixHex(hexA: string, hexB: string, ratio: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  return toHex(r1 + (r2 - r1) * ratio, g1 + (g2 - g1) * ratio, b1 + (b2 - b1) * ratio);
}

/**
 * Computes Layer-2 tenant accent shades (--tenant-accent, hover, soft, ring, on-accent)
 * and enforces >= 4.5:1 WCAG AA contrast for readable on-accent text.
 */
export function computeTenantPalette(
  presetOrHex: string,
  themeMode: 'dark' | 'light'
): ComputedTenantPalette {
  const matchedPreset = TENANT_ACCENT_PRESETS.find(
    (p) => p.id === presetOrHex || p.hex.toLowerCase() === presetOrHex.toLowerCase()
  );

  const id = matchedPreset?.id || 'custom';
  const name = matchedPreset?.name || 'Custom';

  let baseHex = matchedPreset
    ? matchedPreset.id === 'default'
      ? themeMode === 'dark'
        ? DEFAULT_DARK_ACCENT
        : DEFAULT_LIGHT_ACCENT
      : matchedPreset.hex
    : presetOrHex;

  let adjustedForContrast = false;
  let whiteRatio = getContrastRatio('#FFFFFF', baseHex);
  let darkRatio = getContrastRatio('#0F172A', baseHex);

  // Pick optimal readable text color; if neither meets 4.5:1 (e.g. bright midtones),
  // darken or lighten progressively until >= 4.5:1 is guaranteed.
  let onAccent: '#FFFFFF' | '#0F172A' = whiteRatio >= darkRatio ? '#FFFFFF' : '#0F172A';
  let bestRatio = Math.max(whiteRatio, darkRatio);

  if (bestRatio < 4.5) {
    adjustedForContrast = true;
    const targetDarken = whiteRatio >= 3.0;
    for (let step = 0.08; step <= 0.6; step += 0.06) {
      const candidate = targetDarken ? mixHex(baseHex, '#000000', step) : mixHex(baseHex, '#FFFFFF', step);
      const wr = getContrastRatio('#FFFFFF', candidate);
      const dr = getContrastRatio('#0F172A', candidate);
      if (Math.max(wr, dr) >= 4.5) {
        baseHex = candidate;
        onAccent = wr >= dr ? '#FFFFFF' : '#0F172A';
        bestRatio = Math.max(wr, dr);
        break;
      }
    }
  }

  const [r, g, b] = parseHex(baseHex);
  const hover =
    themeMode === 'dark'
      ? mixHex(baseHex, '#FFFFFF', 0.14)
      : mixHex(baseHex, '#000000', 0.16);

  return {
    id,
    name,
    accent: baseHex,
    hover,
    soft: `rgba(${r}, ${g}, ${b}, 0.12)`,
    ring: `rgba(${r}, ${g}, ${b}, 0.45)`,
    onAccent,
    onAccentContrast: bestRatio,
    adjustedForContrast
  };
}
