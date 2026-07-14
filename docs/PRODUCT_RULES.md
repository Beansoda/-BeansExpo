# PRODUCT_RULES.md

# Beans AI Fitness App — Product Rules

> Status: Canonical  
> Stack: React Native · Expo SDK 57 · TypeScript  
> Last aligned with: project bootstrap analysis (Expo `~57.0.4`, RN `0.86.0`, React `19.2.3`)

---

## 1. Product Identity

**Beans** is a premium AI fitness companion. The product must feel like a calm, high-end personal coach—not a noisy gamified dashboard and not a clinical medical tool.

### Brand DNA (reference blend)

| Reference | What we take | What we leave |
|-----------|--------------|---------------|
| Apple | Clarity, restraint, polish, system-level calm | Over-minimal emptiness with no character |
| Nike | Motivation, movement energy, athletic confidence | Aggressive marketing noise |
| Whoop | Physiological seriousness, recovery intelligence | Dense data walls |
| Duolingo | Habit loops, encouragement, streak-like continuity | Cartoon loudness, mascot overuse, gamification clutter |

### One-line promise

Help the user train consistently, recover intelligently, and feel coached—quietly, beautifully, and with AI that stays behind the glass.

---

## 2. Non-Goals (Hard)

- Do not build medical diagnostic claims or clinical advice without explicit legal/product approval.
- Do not ship feature work until architecture and UI layers are scaffolded per `ARCHITECTURE.md` and `UI_RULES.md`.
- Do not add social feeds, chat spam, or notification firehoses in early sprints.
- Do not optimize for Android Material aesthetics (see `UI_RULES.md`).
- Do not put AI decision logic in UI components (see `AI_RULES.md`).

---

## 3. Product Principles

### P1 — Premium first
Every screen must feel intentional. Prefer less UI with better hierarchy over more widgets.

### P2 — Coach, don’t overwhelm
Prefer one clear next action per moment. Data supports the coach; data does not replace the coach.

### P3 — Continuity over novelty
Streaks, recovery status, and today’s plan matter more than “new content” surfaces.

### P4 — Character is replaceable
The on-screen coach character (Rive) is a skin. Product logic must never bind to a single mascot asset.

### P5 — Trust through restraint
AI suggestions must be explainable at the business layer and presented as guidance, not absolute commands.

### P6 — Ship compile-safe increments
Every change must leave the app typecheckable and runnable. No half-broken spikes in `main`.

---

## 4. Core Product Surfaces (Intent Only)

These are product intents for planning—not implementation tickets.

1. **Today** — What should I do now?
2. **Session** — Guide me through the workout.
3. **Recovery** — Am I ready?
4. **Progress** — Am I becoming more consistent / stronger?
5. **Coach** — AI-backed guidance and plan adjustments (business layer only).
6. **Profile / Settings** — Preferences, units, goals, account.

---

## 5. Decision Gate (Before Any Feature PR)

A feature may only be accepted when all are true:

- [ ] Aligns with Product Principles P1–P6
- [ ] Fits folder and layer rules in `ARCHITECTURE.md`
- [ ] Satisfies `CODING_RULES.md` (TypeScript, size, no rewrite of existing behavior)
- [ ] Satisfies `UI_RULES.md` / animation rules (Rive only)
- [ ] Satisfies `AI_RULES.md` if AI-related
- [ ] Appears on `ROADMAP.md` for the current or explicitly pulled-forward sprint

If any box fails: **do not implement**. Update docs or defer the feature.

---

## 6. Documentation Hierarchy

When documents conflict, priority is:

1. `PRODUCT_RULES.md` (why / scope)
2. `ARCHITECTURE.md` (where code lives)
3. `CODING_RULES.md` (how code is written)
4. `UI_RULES.md` (how it looks and moves)
5. `AI_RULES.md` (where intelligence lives)
6. `ROADMAP.md` (when we build what)

---

## 7. Current Project Reality

As of bootstrap:

- Greenfield Expo app (`App.tsx` placeholder only)
- No `src/` layer structure yet
- No navigation, services, or AI modules yet
- Docs in this folder define the target state; **no feature code until Sprint tasks begin**

Agents and engineers must read Expo versioned docs:

https://docs.expo.dev/versions/v57.0.0/
