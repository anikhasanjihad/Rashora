import {
  contrastRatio,
  mixColors,
  normalizeHeroAccent,
  withAlpha,
} from '../src/theme/heroTheme';

const FALLBACK = '#E50914';

describe('heroTheme', () => {
  it('falls back for invalid or grey input', () => {
    expect(normalizeHeroAccent('nope', FALLBACK)).toBe(FALLBACK);
    expect(normalizeHeroAccent('#808080', FALLBACK)).toBe(FALLBACK);
    expect(normalizeHeroAccent('#000000', FALLBACK)).toBe(FALLBACK);
  });

  it('tames neon colours and lifts muddy dark ones', () => {
    const neon = normalizeHeroAccent('#00FF00', FALLBACK);
    const dark = normalizeHeroAccent('#1A0A3A', FALLBACK);
    expect(neon).not.toBe('#00FF00');
    // Accents must stay readable as UI tint on the near-black background.
    expect(contrastRatio(neon, '#0E0E0E')).toBeGreaterThan(4.5);
    expect(contrastRatio(dark, '#0E0E0E')).toBeGreaterThan(4.5);
  });

  it('keeps hue family: purple stays purple', () => {
    const out = normalizeHeroAccent('#6A0DAD', FALLBACK);
    const [r, g, b] = [1, 3, 5].map(i => parseInt(out.slice(i, i + 2), 16));
    expect(b).toBeGreaterThan(g);
    expect(r).toBeGreaterThan(g);
  });

  it('mixes and applies alpha safely', () => {
    expect(mixColors('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(mixColors('rgb(1,2,3)', '#FFFFFF', 0.5)).toBe('rgb(1,2,3)');
    expect(withAlpha('#FF0000', 0.5)).toBe('rgba(255,0,0,0.5)');
    expect(withAlpha('transparent', 0.5)).toBe('transparent');
  });
});

describe('light palette accent', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {createCoherentAccentRolesLight} = require('../src/theme/seeds');
  it.each(['#E50914', '#F5C518', '#00C2FF', '#7CFC00', '#6A0DAD'])(
    'keeps %s readable on white and under white text',
    seed => {
      const roles = createCoherentAccentRolesLight(seed);
      expect(contrastRatio(roles.primary, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(roles.onPrimaryContainer, roles.primaryContainer)).toBeGreaterThan(4.5);
    },
  );
});
