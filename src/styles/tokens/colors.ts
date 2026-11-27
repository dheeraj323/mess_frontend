/**
 * Global Color Tokens
 * Single source of truth for all color palette definitions.
 */

export const colors = {
  // Brand / Primary Palette — Fresh Accessible Emerald
  primary: {
    DEFAULT: 'var(--color-primary, #059669)',
    hover: 'var(--color-primary-hover, #047857)',
    active: 'var(--color-primary-active, #065f46)',
    foreground: 'var(--color-primary-foreground, #ffffff)',
    light: 'var(--color-primary-light, #ecfdf5)',
    border: 'var(--color-primary-border, #a7f3d0)',
  },

  // Secondary Palette
  secondary: {
    DEFAULT: 'var(--color-secondary, #0f172a)',
    hover: 'var(--color-secondary-hover, #1e293b)',
    active: 'var(--color-secondary-active, #334155)',
    foreground: 'var(--color-secondary-foreground, #ffffff)',
    light: 'var(--color-secondary-light, #f8fafc)',
  },

  // Background & Surface
  background: 'var(--color-background, #f8fafc)',
  surface: {
    DEFAULT: 'var(--color-surface, #ffffff)',
    muted: 'var(--color-surface-muted, #f1f5f9)',
    hover: 'var(--color-surface-hover, #f8fafc)',
    subtle: 'var(--color-surface-subtle, #f8f9ff)',
  },

  // Text & Content Colors
  text: {
    primary: 'var(--color-text-primary, #0f172a)',
    secondary: 'var(--color-text-secondary, #475569)',
    muted: 'var(--color-text-muted, #64748b)',
    subtle: 'var(--color-text-subtle, #94a3b8)',
    inverse: 'var(--color-text-inverse, #ffffff)',
  },

  // Borders
  border: {
    DEFAULT: 'var(--color-border, #e2e8f0)',
    subtle: 'var(--color-border-subtle, #f1f5f9)',
    strong: 'var(--color-border-strong, #cbd5e1)',
    focus: 'var(--color-border-focus, #2563eb)',
  },

  // Semantic Status Colors
  success: {
    DEFAULT: 'var(--color-success, #16a34a)',
    hover: 'var(--color-success-hover, #15803d)',
    foreground: 'var(--color-success-foreground, #166534)',
    bg: 'var(--color-success-bg, #f0fdf4)',
    border: 'var(--color-success-border, #bbf7d0)',
  },
  warning: {
    DEFAULT: 'var(--color-warning, #d97706)',
    hover: 'var(--color-warning-hover, #b45309)',
    foreground: 'var(--color-warning-foreground, #92400e)',
    bg: 'var(--color-warning-bg, #fffbeb)',
    border: 'var(--color-warning-border, #fde68a)',
  },
  error: {
    DEFAULT: 'var(--color-error, #dc2626)',
    hover: 'var(--color-error-hover, #b91c1c)',
    foreground: 'var(--color-error-foreground, #991b1b)',
    bg: 'var(--color-error-bg, #fef2f2)',
    border: 'var(--color-error-border, #fecaca)',
  },
  info: {
    DEFAULT: 'var(--color-info, #4f46e5)',
    hover: 'var(--color-info-hover, #4338ca)',
    foreground: 'var(--color-info-foreground, #3730a3)',
    bg: 'var(--color-info-bg, #eef2ff)',
    border: 'var(--color-info-border, #c7d2fe)',
  },
} as const;

export type ColorTokens = typeof colors;
