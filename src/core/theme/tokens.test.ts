/**
 * Regression Tests for Theme Tokens & Palette Integrity
 */

jest.mock('react-native', () => ({
  Platform: {
    select: (obj: Record<string, unknown>) => obj.default ?? obj.ios ?? obj.android,
  },
}));

import { Themes, ClassicColors, SunsetColors, Typography, Spacing } from './tokens';

describe('Theme Tokens', () => {
  it('exposes classic and sunset themes with matching token keys', () => {
    const classicKeys = Object.keys(ClassicColors).sort();
    const sunsetKeys = Object.keys(SunsetColors).sort();
    expect(classicKeys).toEqual(sunsetKeys);
    expect(Themes.classic.colors).toEqual(ClassicColors);
    expect(Themes.sunset.colors).toEqual(SunsetColors);
  });

  it('defines valid typography and spacing scales', () => {
    expect(Typography.size.heroEnglish).toBeGreaterThan(Typography.size.heroUrdu);
    expect(Spacing.md).toBe(16);
  });
});
