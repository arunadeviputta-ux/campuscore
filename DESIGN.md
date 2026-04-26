# CampusCore Design Brief

## Vision
University-grade college management system: trustworthy, professional, information-dense. Three portals (Student, Admin, Faculty) with consistent refined minimalism and role-based sidebar navigation.

## Tone & Differentiation
Refined institutional minimalism — inspired by Linear and Notion. Academic authority without coldness. Each portal sidebar reflects its role (primary blue for core, accent teal for Faculty actions, destructive red for Admin warnings). Data tables prioritize glanceable KPIs and clear hierarchies.

## Palette
| Token | Light OKLCH | Dark OKLCH | Usage |
|---|---|---|---|
| Primary (Academic Blue) | 0.52 0.18 260 | 0.70 0.12 260 | Navigation, primary CTAs, headers |
| Secondary (Slate) | 0.40 0.06 260 | 0.28 0.05 260 | Inactive navigation, secondary UI |
| Accent (Teal) | 0.62 0.15 190 | 0.75 0.12 190 | Mark attendance, submit grades, key actions |
| Destructive (Red) | 0.55 0.22 25 | 0.65 0.19 22 | Warnings, delete actions |
| Background | 0.98 0 0 | 0.10 0 0 | Page base |
| Card | 0.99 0 0 | 0.14 0 0 | Data containers, elevated surfaces |
| Muted | 0.92 0 0 | 0.20 0 0 | Inactive, disabled, alternating rows |
| Border | 0.88 0 0 | 0.22 0 0 | Data table lines, subtle dividers |

## Typography
- **Display:** General Sans (modern academic-grade, headers and portal titles)
- **Body:** General Sans (consistent, readable at all sizes, ideal for dashboards)
- **Mono:** JetBrains Mono (timestamps, grade data, code snippets)
- **Scale:** 12px/14px body, 16px/18px section headers, 24px/28px portal titles

## Shape & Spacing
- **Radius:** 6px (minimal, institutional, not playful)
- **Base spacing:** 4px grid (tight, information-dense)
- **Card padding:** 16px (content breathing room)
- **Gap between sections:** 24px

## Structural Zones
| Zone | Treatment |
|---|---|
| **Header/Navbar** | bg-sidebar (dark blue), border-b, sticky, white text |
| **Sidebar** | bg-sidebar (dark blue), white text, accent highlight on active, teal accent for faculty actions |
| **Main Content** | bg-background, data tables with striped rows (muted/30 alternating) |
| **Cards** | bg-card with border-border, subtle shadow, rounded-sm |
| **Data Tables** | bordered rows, header row with secondary background, body rows striped |
| **Footer** | bg-muted/20, border-t, muted text |

## Component Patterns
- **KPI Cards:** bg-card, border, minimal shadow, clear numeric hierarchy
- **Data Tables:** alternating row backgrounds (even rows: bg-muted/30), crisp borders, mono fonts for numeric data
- **Buttons:** Primary (bg-primary, white text), Secondary (bg-secondary, foreground text), Accent (bg-accent)
- **Forms:** input with border-input, focus ring-2 ring-primary, label in secondary
- **Navigation:** Sidebar with role-specific icon highlights, active item with accent left border

## Motion
- **Fade-in:** All content on page load (0.2s ease-out)
- **Slide-in-right:** Modal/drawer entries (0.2s ease-out)
- **Smooth transitions:** All interactive elements (0.3s cubic-bezier(0.4, 0, 0.2, 1))
- **No bounce, no overshoot:** Institutional tone precludes playful animation

## Constraints
- Zero chroma on backgrounds/borders (grey only)
- No full-page gradients (institutional, not marketing)
- Data tables must have readable contrast (striped rows, min 0.45 L difference)
- Sidebar permanent on desktop, collapsible on mobile
- All icons use system icon set (Radix) or custom SVG, never emoji

## Signature Detail
**Role-specific sidebar color accents:** Each portal's sidebar has a subtle hue highlight — blue for Student (core academic), teal-accent actions for Faculty (mark attendance/grades), red-warning highlights for Admin (system health/overrides). Creates instant role recognition and visual consistency across portals.
