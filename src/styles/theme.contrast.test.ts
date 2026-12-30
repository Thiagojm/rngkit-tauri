/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Vitest stubs CSS imports and runs from the project root, so read the file.
const themeCss = readFileSync('src/styles/theme.css', 'utf8');

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const raw = hex.replace('#', '');
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('theme contrast', () => {
  it('meets 4.5:1 for body and muted text in light and dark palettes', () => {
    expect(contrast('#152033', '#f4f7fb')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#4a5a70', '#f4f7fb')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#f4f7fb', '#1d6fd8')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#1b7f46', '#f4f7fb')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#1d6fd8', '#f4f7fb')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#b42318', '#f4f7fb')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#e8eef5', '#101826')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#9aabc0', '#101826')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#101826', '#6ea8f0')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#3dd68c', '#101826')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#6ea8f0', '#101826')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#f97066', '#101826')).toBeGreaterThanOrEqual(4.5);
  });

  it('meets 4.5:1 on cards and on the selected menu item', () => {
    const light = ['#152033', '#4a5a70', '#1b7f46', '#1d6fd8', '#b42318'];
    const dark = ['#e8eef5', '#9aabc0', '#3dd68c', '#6ea8f0', '#f97066'];
    for (const [colors, raised, soft, link] of [
      [light, '#ffffff', '#e3eefb', '#1557ab'],
      [dark, '#162032', '#1d3150', '#8cbcf5'],
    ] as const) {
      for (const color of colors) {
        expect(contrast(color, raised)).toBeGreaterThanOrEqual(4.5);
      }
      // Body and muted text also sit on the update banner.
      for (const color of [link, colors[0], colors[1]]) {
        expect(contrast(color, soft)).toBeGreaterThanOrEqual(4.5);
      }
      expect(themeCss).toContain(`--color-surface-raised: ${raised};`);
      expect(themeCss).toContain(`--color-action-soft: ${soft};`);
    }
    expect(contrast('#4a5a70', '#e8eef5')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#9aabc0', '#1f2b40')).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps Stop text readable on its normal and hover backgrounds', () => {
    // Light: inverse surface #152033 / hover #2a3a54 with #f4f7fb text.
    expect(contrast('#f4f7fb', '#152033')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#f4f7fb', '#2a3a54')).toBeGreaterThanOrEqual(4.5);
    // Dark: inverse surface #e8eef5 / hover #c5d0de with #101826 text.
    expect(contrast('#101826', '#e8eef5')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#101826', '#c5d0de')).toBeGreaterThanOrEqual(4.5);

    // Guard the literals above against drift in theme.css.
    expect(themeCss).toContain(
      '--color-action-stop: var(--color-surface-inverse);',
    );
    expect(themeCss).toContain(
      '--color-action-stop-text: var(--color-text-inverse);',
    );
    expect(themeCss).toContain('--color-action-stop-hover: #2a3a54;');
    expect(themeCss.match(/--color-action-stop-hover: #c5d0de;/g)).toHaveLength(
      2,
    );
    expect(themeCss.match(/--color-surface-inverse: #152033;/g)).toHaveLength(
      1,
    );
    expect(themeCss.match(/--color-surface-inverse: #e8eef5;/g)).toHaveLength(
      2,
    );
  });
});
