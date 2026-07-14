# UI_RULES.md

# Beans AI Fitness App — UI Rules

> Status: Canonical  
> Visual compass: Apple × Nike × Whoop × Duolingo (selectively)

---

## 1. Design Thesis

Beans UI must feel **premium, calm, athletic, and encouraging**.

| Ingredient | Expression in Beans |
|------------|---------------------|
| Apple | Large type hierarchy, ample whitespace, precise spacing, quiet chrome |
| Nike | Confident CTAs, movement-forward imagery of intent, athletic energy without clutter |
| Whoop | Serious recovery / readiness cues, restrained metrics, credibility |
| Duolingo | Habit continuity and friendly coach presence—**not** loud gamification |

If a screen could be mistaken for a generic Material dashboard or a neon fitness marketing page, it fails.

---

## 2. Visual Requirements (Must)

### 2.1 Luxury & restraint
- **大量留白** — Prefer empty space over extra cards
- One primary message per viewport moment
- Hierarchy: Brand / Status → Headline → One support line → One CTA group

### 2.2 Materials
- **玻璃材質 (glass)** for overlays, sheets, and elevated chrome
- Soft translucent surfaces over harsh opaque panels when stacking content
- Blur must remain performant; degrade gracefully if glass is unavailable

### 2.3 Shadows
- **柔和陰影** only—low opacity, large soft radius
- No stacked “neon glow” or multi-layer aggressive shadows
- Elevation should feel like light physical depth, not Photoshop drama

### 2.4 Motion
- Target **60fps** for interactive and character motion
- Prefer Rive for expressive / character animation (see Animation Rules)
- Transitions: short, easeful, purposeful—presence, not decoration

---

## 3. Color System

### Primary palette
- **Black / White** as the dominant system
- **少量藍色** as the sole accent family (links, focus, key metrics, primary emphasis)

### Token intent (names illustrative)

| Token | Role |
|-------|------|
| `bg.primary` | Near-white or deep black surfaces (theme modes) |
| `fg.primary` | High-contrast text |
| `fg.secondary` | Quiet supporting text |
| `accent.blue` | Sparse emphasis only |
| `glass.fill` / `glass.border` | Translucent materials |
| `shadow.soft` | Soft elevation |

### Rules
- Accent blue must never dominate a full screen wash
- Metrics and charts use neutrals first; blue only for the focal series
- Dark/light modes must preserve the same restraint—no “fun” alternate palettes

---

## 4. Typography & Layout

- Expressive but controlled type hierarchy (display / title / body / caption)
- Avoid default “AI SaaS” stacks as brand identity fonts when custom fonts are introduced; until then, system SF / platform fonts are acceptable for polish
- Generous vertical rhythm: prefer 8pt spacing scale
- Safe areas respected; never crowd Home Indicator / Dynamic Island

---

## 5. Components & Interaction

### Allowed
- Quiet primary buttons (solid black/white or restrained blue)
- Text buttons and ghost buttons with clear hit targets
- Glass sheets / modals
- Progress that feels Whoop-serious, not carnival meters

### Forbidden
- **廉價漸層** (cheap multipoint rainbow / candy gradients)
- **花俏按鈕** (bevels, glitter, sticker CTA, emoji-stuffed buttons)
- **Android Material default look** as product language (FAB-first patterns, dense chips spam, ink-ripple as brand)
- Hero overlays of floating badges, promo stickers, chip clouds
- Card grids as the default information architecture—**cards only when they contain a real interaction**

---

## 6. Screen Composition Rules

1. **One composition per first viewport** — not a mini-dashboard
2. **One job per section** — one headline, one short support line
3. Coach character (Rive) may appear as presence, never as cluttering decoration spam
4. Do not place stats strips, schedules, address blocks, or secondary marketing in the first viewport of marketing/onboarding surfaces
5. Prefer empty/quiet states that still feel premium

---

## 7. Animation Rules (UI + Character)

### Required
- All **character / expressive coach animations** must be implementable with **Rive**
- Animation consumers use abstract intents (`idle`, `listen`, `encourage`, `celebrate`, `rest`) so **characters are replaceable**
- Interaction feedback should sustain **60fps** on target devices

### Forbidden
- **Lottie** (and any Lottie runtime dependency)
- Binding product logic to a specific mascot file name
- Endless looping decorative motion that competes with content

### Tech note
- Rive lives under `src/animation/` + `assets` (see `ARCHITECTURE.md`)
- Layout transitions may use Reanimated/Gesture Handler when appropriate, but must not become a second character animation system that replaces Rive

---

## 8. Platform Polish

- iOS feel is the brand north star
- Android must run and look coherent, but do not import Material Design as the visual language
- Haptics: subtle, rare, meaningful (successful set, plan complete)—never spam

---

## 9. Accessibility

- Contrast meeting readable text standards on glass surfaces (text not washed out)
- Touch targets ≥ 44×44 pt equivalent
- Reduce Motion: character animations must support a subdued/idle-safe mode

---

## 10. Review Checklist (UI PR)

- [ ] Looks premium at rest (whitespace + hierarchy)
- [ ] Palette is black/white + sparse blue
- [ ] Glass + soft shadow, no cheap gradients
- [ ] No flashy buttons / Material brand language
- [ ] Character motion is Rive-backed and skin-swappable
- [ ] No Lottie added
- [ ] Feels 60fps; no janky opacity thrash
