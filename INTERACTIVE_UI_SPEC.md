# 🚀 Interactive Next-Gen UI Design System & Style Specification

This document is a comprehensive, standalone **UI Style & Formatting Reference Specification**. You can copy and paste this document (or individual sections) directly into AI prompts or developer guidelines to produce consistent, high-end, interactive user interfaces across any web application.

---

## 📐 1. Core Visual Identity & Motion Philosophy

- **Visual Style**: Modern Glassmorphic Tactile Minimalism (Sleek dark/light surfaces, semi-transparent blur backdrops, crisp hairline borders, glowing accents, tactile hover depth).
- **Interactive Feedback**: Micro-animations on all interactive elements (`hover:scale-[1.02]`, `active:scale-[0.98]`, smooth `transition-all duration-200 ease-out`).
- **Focus States**: High-visibility glowing rings (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60 focus-visible:ring-offset-2`).
- **Base Grid**: 4px/8px incremental layout grid.

---

## 🔤 2. Typography & Text Styling System

### Font Stacks
- **Primary Display & Body**: `'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif`
- **Monospace / Code / Data**: `'JetBrains Mono', 'Fira Code', monospace`

### Typography Hierarchy Scale

| Typography Level | CSS / Utility Classes | Size (rem / px) | Line Height | Weight | Letter Spacing | Usage Context |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | `text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight` | `3.75rem / 60px` | `1.1` | `800` | `-0.025em` | Landing headers, hero banners |
| **H1 Title** | `text-3xl sm:text-4xl font-bold tracking-tight` | `2.25rem / 36px` | `1.2` | `700` | `-0.02em` | Main page titles, primary dashboard headings |
| **H2 Section** | `text-2xl sm:text-3xl font-bold tracking-tight` | `1.875rem / 30px` | `1.25` | `700` | `-0.015em` | Major content sections, card grid headers |
| **H3 Module** | `text-xl sm:text-2xl font-semibold tracking-normal` | `1.5rem / 24px` | `1.3` | `600` | `0em` | Card headers, widget titles, step headers |
| **H4 Sub-Module**| `text-lg sm:text-xl font-semibold tracking-normal` | `1.25rem / 20px` | `1.4` | `600` | `0em` | Modal titles, form group titles |
| **H5 Sub-Title** | `text-base font-semibold` | `1.0rem / 16px` | `1.5` | `600` | `0em` | Small component titles, list group titles |
| **H6 Micro-Title**| `text-sm font-semibold uppercase tracking-wider` | `0.875rem / 14px` | `1.4` | `600` | `0.05em` | Section overlines, category headers |
| **Body Large** | `text-base sm:text-lg font-normal leading-relaxed` | `1.125rem / 18px` | `1.6` | `400` | `0em` | Subtitles, intro paragraphs, lead text |
| **Body Base** | `text-sm sm:text-base font-normal leading-normal` | `1.0rem / 16px` | `1.5` | `400` | `0em` | Primary body text, descriptions, table cells |
| **Body Small** | `text-xs sm:text-sm font-normal leading-normal` | `0.875rem / 14px` | `1.4` | `400` | `0em` | Secondary descriptions, helper text, metadata |
| **Caption** | `text-xs font-medium leading-tight` | `0.75rem / 12px` | `1.3` | `500` | `0em` | Tooltips, timestamp labels, subtle notes |
| **Form Label** | `text-xs sm:text-sm font-medium tracking-wide uppercase` | `0.75rem / 12px` | `1.2` | `600` | `0.025em` | Input labels, select titles |
| **Badge Text** | `text-xs font-semibold tracking-wide` | `0.75rem / 12px` | `1.0` | `600` | `0.02em` | Pills, status indicators, counter tags |
| **Code / Mono** | `font-mono text-xs sm:text-sm font-medium` | `0.875rem / 14px` | `1.4` | `500` | `0em` | API tokens, code snippets, monetary values |

### Text Color & Visual Effects
- **Primary Text**: `text-slate-900 dark:text-slate-50`
- **Secondary Text**: `text-slate-600 dark:text-slate-400`
- **Muted Text**: `text-slate-400 dark:text-slate-500`
- **Gradient Text**: `bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 bg-clip-text text-transparent`
- **Glow Text**: `text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.4)]`
- **Interactive Link**: `text-cyan-600 dark:text-cyan-400 hover:underline hover:text-cyan-500 font-medium transition-colors`

---

## 🔘 3. Button Formatting & Interactive Controls

### Button Anatomy
All buttons follow a strict interactive state machine with smooth scaling and glow feedback:
- **Base Transition**: `transition-all duration-200 ease-out active:scale-[0.98] select-none inline-flex items-center justify-center font-medium shadow-sm`
- **Border Radius**: `rounded-xl` (Smooth modern rounded edges)
- **Gap between Icon & Text**: `gap-2` (8px gap)

### Button Variants

#### 1. Primary Glow Button (Gradient / High Emphasis Action)
- **Style**: `bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white hover:opacity-95 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-cyan-400/30`
- **Usage**: Primary CTA, Submit form, Confirm transaction.

#### 2. Secondary Glass Button (Medium Emphasis)
- **Style**: `bg-slate-900/80 dark:bg-slate-800/80 backdrop-blur-md text-white border border-slate-700/50 hover:bg-slate-800 hover:border-slate-600 hover:shadow-md`
- **Usage**: Secondary actions, Filter buttons, Toolbars.

#### 3. Soft Tint Button (Subtle Highlight)
- **Style**: `bg-cyan-500/10 dark:bg-cyan-400/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 hover:bg-cyan-500/20 hover:border-cyan-500/30`
- **Usage**: Tags, Filter toggles, Quick actions.

#### 4. Outline Hairline Button
- **Style**: `bg-transparent text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800/60`
- **Usage**: Cancel, Back, Secondary options.

#### 5. Minimal Ghost Button
- **Style**: `bg-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/50`
- **Usage**: Icon actions, Header controls, Pagination.

#### 6. Destructive / Danger Button
- **Style**: `bg-gradient-to-r from-red-600 to-rose-600 text-white hover:opacity-95 hover:shadow-[0_0_18px_rgba(225,29,72,0.4)] border border-red-400/30`
- **Usage**: Delete, Remove, Reject, Log out.

### Button Size Variants

| Size | Height | Horizontal Padding | Vertical Padding | Font Size | Icon Size | Border Radius |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **XS (Extra Small)** | `28px (h-7)` | `10px (px-2.5)` | `4px (py-1)` | `11px (text-[11px])` | `14px (w-3.5 h-3.5)` | `rounded-lg (8px)` |
| **SM (Small)** | `36px (h-9)` | `14px (px-3.5)` | `6px (py-1.5)` | `13px (text-xs)` | `16px (w-4 h-4)` | `rounded-xl (12px)` |
| **MD (Medium - Standard)** | `44px (h-11)`| `20px (px-5)` | `10px (py-2.5)`| `14px (text-sm)` | `18px (w-4.5 h-4.5)`| `rounded-xl (12px)` |
| **LG (Large)** | `52px (h-13)`| `28px (px-7)` | `14px (py-3.5)`| `16px (text-base)`| `20px (w-5 h-5)` | `rounded-2xl (16px)`|
| **Icon Only (Square/Round)**| Match Height | Equal Padding | Equal Padding | `14px - 18px` | `18px - 20px` | `rounded-xl / full` |

---

## 📏 4. Spacing Scale, Padding & Margin Rules

### Spacing Scale System (4px Base Grid)

| Token Name | Rem Value | Pixel Value | Tailwind Utility Class | Recommended Usage |
| :--- | :--- | :--- | :--- | :--- |
| **`space-3xs`** | `0.125rem` | `2px` | `p-0.5 / gap-0.5` | Hairline offsets, border gaps |
| **`space-2xs`** | `0.25rem` | `4px` | `p-1 / gap-1` | Badge internal padding, micro gaps |
| **`space-xs`** | `0.5rem` | `8px` | `p-2 / gap-2` | Button inner gap, list item padding |
| **`space-sm`** | `0.75rem` | `12px` | `p-3 / gap-3` | Compact card padding, form input inner gap |
| **`space-md`** | `1.0rem` | `16px` | `p-4 / gap-4` | Standard card padding, grid gap |
| **`space-lg`** | `1.5rem` | `24px` | `p-6 / gap-6` | Main card inner container padding, section gaps |
| **`space-xl`** | `2.0rem` | `32px` | `p-8 / gap-8` | Dashboard page content padding, modal padding |
| **`space-2xl`** | `3.0rem` | `48px` | `p-12 / gap-12`| Landing page section spacing |
| **`space-3xl`** | `4.0rem` | `64px` | `p-16 / gap-16`| Hero section spacing |

### Component Padding Guidelines

- **Cards & Containers**:
  - **Compact Card**: `p-4 sm:p-5` (16px - 20px)
  - **Standard Dashboard Card**: `p-5 sm:p-6` (20px - 24px)
  - **Hero / Feature Container**: `p-6 sm:p-8 lg:p-10` (24px - 40px)
- **Table Cells**:
  - **Padding**: `px-4 py-3 sm:px-6 sm:py-4`
- **Form Inputs**:
  - **Horizontal Padding**: `px-4` (16px)
  - **Vertical Padding**: `py-2.5` (10px) for standard height `h-11` (44px)
- **Modal Dialogs**:
  - **Header Padding**: `px-6 py-5 border-b border-slate-200 dark:border-slate-800`
  - **Body Padding**: `p-6 space-y-4`
  - **Footer Padding**: `px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3`

---

## 🖼️ 5. Cards, Glassmorphic Surfaces & Depth System

### Glassmorphic Card (Primary Surface)
- **Structure**:
  ```html
  <div class="relative bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] transition-all duration-300 hover:shadow-[0_12px_40px_rgba(6,182,212,0.1)] hover:border-cyan-500/30">
    <!-- Card Content -->
  </div>
  ```

### Interactive Hover Action Card
- **Structure**:
  ```html
  <div class="group relative bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/50 hover:shadow-[0_10px_30px_rgba(6,182,212,0.15)] cursor-pointer">
    <!-- Accent Gradient Glow Border on Hover -->
    <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
  </div>
  ```

---

## 📝 6. Form Inputs & Interactive Controls

### Text Input Field
- **Base Style**: `w-full h-11 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all shadow-inner`
- **With Icon Left**: Add `pl-11` and position icon absolute at `left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4`.

### Toggle Switch
- **Track**: `w-12 h-6 bg-slate-300 dark:bg-slate-700 rounded-full p-1 transition-colors cursor-pointer data-[checked=true]:bg-cyan-500`
- **Thumb**: `w-4 h-4 bg-white rounded-full shadow-md transition-transform transform data-[checked=true]:translate-x-6`

---

## 📋 7. Master LLM Input Template (Copy & Paste Ready)

> **Copy everything in the box below and pass it into any LLM prompt when requesting UI code:**

```text
[UI DESIGN SPECIFICATION]
Follow these exact formatting and styling rules:

1. TYPOGRAPHY:
   - Primary Headings: Plus Jakarta Sans / Inter, bold, tight tracking. H1: text-3xl sm:text-4xl, H2: text-2xl sm:text-3xl, H3: text-xl sm:text-2xl.
   - Body Text: text-sm sm:text-base, text-slate-600 dark:text-slate-400, leading-relaxed.
   - Labels / Overlines: text-xs font-semibold uppercase tracking-wider text-slate-500.

2. BUTTON STYLING:
   - Base: transition-all duration-200 ease-out active:scale-[0.98] rounded-xl font-medium shadow-sm inline-flex items-center justify-center gap-2.
   - Primary: bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white hover:opacity-95 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-cyan-400/30.
   - Secondary: bg-slate-900/80 dark:bg-slate-800/80 backdrop-blur-md text-white border border-slate-700/50 hover:bg-slate-800.
   - Outline: border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800.
   - Sizes: SM (h-9 px-3.5 text-xs), MD (h-11 px-5 text-sm), LG (h-13 px-7 text-base).

3. SPACING & MARGINS:
   - Card Padding: p-5 sm:p-6.
   - Section Spacing: space-y-6 sm:space-y-8.
   - Form Field Gap: space-y-4.
   - Grid Gaps: gap-4 sm:gap-6.

4. CARDS & SURFACES:
   - Glassmorphic Cards: bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)].
   - Hover Card Shift: transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/50 hover:shadow-[0_10px_30px_rgba(6,182,212,0.15)].

5. INPUT FIELDS:
   - h-11 px-4 bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500.
```
