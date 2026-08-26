# MessPass Global Design System Documentation

Welcome to the **MessPass Global Design System & UI Theme** documentation.
This document outlines the centralized design architecture, tokens, typography scale, component variants, and best practices for extending and consuming the design system across the application.

---

## 1. Design Token Architecture

All visual tokens are defined in **`src/styles/tokens/`** and exported via **`src/styles/theme.ts`**.
Corresponding CSS custom properties are registered in **`src/app/globals.css`**.

### Structure:
```text
src/styles/
├── tokens/
│   ├── colors.ts       # Semantic & brand colors
│   ├── typography.ts   # Font scale, line heights, font weights
│   ├── spacing.ts      # Spacing scale tokens
│   ├── radii.ts        # Border radius tokens
│   └── shadows.ts      # Shadow & elevation tokens
├── theme.ts            # Centralized TypeScript export
└── globals.css         # CSS Variables & base element rules
```

---

## 2. Typography System

Typography is consumed via the `<Typography>` component in `src/components/ui/Typography.tsx`.

### Available Variants:
- `h1`: Page title / Hero heading (`3xl` / `4xl`, `extrabold`, `tight`)
- `h2`: Section title (`2xl`, `bold`)
- `h3`: Sub-section heading (`xl`, `bold`)
- `h4`: Card / Module title (`base` / `lg`, `semibold`)
- `h5`: Sub-heading (`sm` / `base`, `semibold`)
- `h6`: Small title / Inline heading (`xs` / `sm`, `semibold`)
- `body`: Primary paragraph text (`sm` / `base`, `normal`)
- `body-small`: Secondary paragraph text (`xs` / `sm`, `normal`)
- `caption`: Micro-copy & badges (`11px` / `xs`, `medium`)
- `label`: Uppercase field labels (`xs`, `bold`, `wider`, uppercase)
- `muted`: Muted secondary text
- `link`: Interactive link text styling

### Usage Example:
```tsx
import { Typography } from '@/components/ui/Typography';

// Page Heading
<Typography variant="h1" color="primary">
  Hostel Meal Booking
</Typography>

// Form Field Label
<Typography as="label" variant="label" color="secondary">
  Roll Number
</Typography>

// Muted Body Text
<Typography variant="body-small" color="muted">
  Select your meal option for tomorrow's lunch session.
</Typography>
```

---

## 3. Button System & Variants

Buttons are consumed via `<Button>` in `src/components/ui/Button.tsx`.

### Button Variants:
- `primary`: Solid blue primary action button (`bg-blue-600`)
- `secondary`: Slate dark solid action button (`bg-slate-900`)
- `tertiary`: Soft tinted background button (`bg-blue-50 text-blue-700`)
- `outline`: Bordered white button (`border border-slate-300`)
- `ghost`: Transparent hover button (`bg-transparent text-slate-600`)
- `danger`: Red destructive action button (`bg-red-600`)

### Button Sizes:
- `sm`: Height `32px` (`h-8`), font `12px`
- `md`: Height `36px` (`h-9`), font `14px`
- `lg`: Height `44px` (`h-11`), font `14px`

### Usage Example:
```tsx
import { Button } from '@/components/ui/Button';
import { Save, Trash2, ArrowRight } from 'lucide-react';

<Button variant="primary" size="md" leftIcon={<Save className="w-4 h-4" />}>
  Save Changes
</Button>

<Button variant="outline" size="sm">
  Cancel
</Button>

<Button variant="danger" size="sm" leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
  Delete Booking
</Button>

<Button variant="tertiary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
  Next Step
</Button>
```

---

## 4. Semantic Color Palette

Never hardcode hexadecimal values (e.g. `#123456`) in components. Use semantic token classes or CSS custom variables.

| Token | CSS Variable | Purpose |
| :--- | :--- | :--- |
| `primary` | `var(--color-primary)` | Primary brand action color (`#2563eb`) |
| `secondary` | `var(--color-secondary)` | Dark accent / header color (`#0f172a`) |
| `background` | `var(--color-background)` | App background (`#f8fafc`) |
| `surface` | `var(--color-surface)` | Card & Modal surface background (`#ffffff`) |
| `text-primary` | `var(--color-text-primary)` | Main body & heading text (`#0f172a`) |
| `text-muted` | `var(--color-text-muted)` | Muted secondary text (`#64748b`) |
| `border` | `var(--color-border)` | Subtle card & layout divider border (`#e2e8f0`) |
| `success` | `var(--color-success)` | Positive status / valid pass (`#16a34a`) |
| `warning` | `var(--color-warning)` | Warning status / pending (`#d97706`) |
| `error` | `var(--color-error)` | Error / denied pass (`#dc2626`) |
| `info` | `var(--color-info)` | Information banner (`#4f46e5`) |

---

## 5. Spacing Scale, Border Radii & Elevation Shadows

### Spacing Scale:
Use spacing tokens (`xs`, `sm`, `md`, `lg`, `xl`, `2xl`) for consistent padding and margins:
- `spacing-xs`: `6px` (`0.375rem`)
- `spacing-sm`: `8px` (`0.5rem`)
- `spacing-md`: `12px` (`0.75rem`)
- `spacing-base`: `16px` (`1rem`)
- `spacing-lg`: `20px` (`1.25rem`)
- `spacing-xl`: `24px` (`1.5rem`)
- `spacing-2xl`: `32px` (`2rem`)

### Border Radii:
- `radius-sm`: `6px` (Badges, small tags)
- `radius-md`: `8px` (Buttons, small cards)
- `radius-lg`: `12px` (Inputs, Selects, Standard Cards)
- `radius-xl`: `16px` (Large Modals, Containers)
- `radius-full`: `9999px` (Avatars, Status indicators)

### Elevation Shadows:
- `shadow-xs`: Subtle card & header elevation
- `shadow-sm`: Interactive button elevation
- `shadow-card`: Card component shadow
- `shadow-floating`: Modals, dialogs & floating toasts

---

## 6. How to Build a New Component Using the Design System

When creating a new component:

1. Import design system tokens or existing UI components:
   ```tsx
   import { Typography } from '@/components/ui/Typography';
   import { Button } from '@/components/ui/Button';
   import { Card, CardHeader, CardContent } from '@/components/ui/Card';
   ```
2. Avoid arbitrary hardcoded utility values like `text-[27px]` or `bg-[#0b1c30]`. Use token-aligned utility classes or `<Typography>` variants.
3. Ensure interactive elements support keyboard focus styles (`focus-visible:ring-2 focus-visible:ring-blue-600`).
4. Ensure responsive behavior by combining responsive typography and grid tokens (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`).

---

## 7. Guidelines for Adding New Global Tokens

If a new brand or status token is needed across the project:
1. Add the token definition to the relevant file in **`src/styles/tokens/`** (e.g. `colors.ts`).
2. Add the corresponding CSS custom property to `:root` in **`src/app/globals.css`**.
3. Update this `DESIGN_SYSTEM.md` documentation file to keep developers informed.
