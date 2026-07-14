# ROADMAP.md

# Beans AI Fitness App — Roadmap

> Status: Canonical planning doc  
> Rule: This file sequences work. **No feature implementation in the norms pass.**  
> Stack baseline: Expo SDK 57 · React Native 0.86 · React 19.2 · TypeScript strict

---

## 0. North Star

Ship a premium AI fitness companion with:

- Calm Apple/Nike/Whoop/Duolingo-blended UI
- Rive-based replaceable coach character
- AI confined to the business layer
- App Store / Play Store ready quality

---

## 1. Sprint Overview

| Phase | Name | Outcome |
|-------|------|---------|
| Sprint 0 | Norms & bootstrap alignment | Docs exist; engineering contracts locked (**this delivery**) |
| Sprint 1 | Foundation shell | Folder architecture, theme, navigation skeleton, design tokens, Rive pipeline stub |
| Sprint 2 | Core training loop | Today + Session surfaces with business workout logic (non-AI or rule-based first) |
| Sprint 3 | Recovery & progress | Recovery + Progress surfaces; Whoop-like seriousness without data clutter |
| Sprint 4 | Coach AI v1 | Business-layer AI suggestions wired into Today/Coach; UI display-only |
| Sprint 5 | Character & habit polish | Swappable Rive characters, habit continuity, haptics, empty states |
| Sprint 6 | Hardening | Performance 60fps, a11y, offline/storage, analytics, crash hygiene |
| Sprint 7 | Beta | TestFlight / internal Play track, feedback loop, bug bash |
| Sprint 8 | Launch candidate | Store listings, compliance review, pricing/paywall (if any), RC freeze |
| Sprint 9 | GA (正式上市) | Public release + monitoring + hotfix protocol |

Sprints are sequential unless product explicitly pulls a thin vertical slice forward.  
**Do not start Sprint N+1 feature work until Sprint N exit criteria pass.**

---

## 2. Sprint 0 — Norms (Current)

### Goals
- Establish `docs/` canon: Product, Architecture, UI, Coding, AI, Roadmap
- Analyze bootstrap Expo app reality (placeholder `App.tsx`, no `src/` yet)

### Exit criteria
- [x] Six docs present under `docs/`
- [ ] Engineers/agents agree to gate PRs on these docs
- [ ] No feature UI shipped in this sprint (intentional)

---

## 3. Sprint 1 — Foundation Shell

### Goals
- Scaffold `src/` layers per `ARCHITECTURE.md`
- Adopt Expo Router (`app/`) as navigation root
- Introduce `theme/` tokens: black/white + sparse blue, space scale, soft elevation, glass primitives
- Add Animation Layer stub: Rive runtime + `animationIntent` controller interface (placeholder character allowed)
- Coding gates: strict TS, lint/typecheck scripts as needed

### Non-goals
- Full workout engine
- Real AI calls
- Polished marketing site

### Exit criteria
- App boots into a quiet shell with placeholder routes (Today / Session / Recovery / Progress / Profile)
- Glass + typography primitives exist
- Rive plays an idle character via Animation Layer (swappable path proven)
- No Lottie dependency
- Typecheck clean

---

## 4. Sprint 2 — Core Training Loop

### Goals
- Business workout domain (plan structure, set tracking) **without** requiring AI
- Today screen: one primary next action
- Session screen: guide through a workout with premium calm UI
- Services: local persistence for in-progress sessions

### Exit criteria
- User can start and complete a basic session
- Logic lives in `src/business/workout/`
- Screens remain thin; components ≤ 300 lines
- UI matches `UI_RULES.md` (whitespace, no cheap gradients)

---

## 5. Sprint 3 — Recovery & Progress

### Goals
- Recovery surface: readiness / rest guidance (rule-based first)
- Progress surface: consistency and strength signals without dashboard clutter
- Shared domain types for history

### Exit criteria
- Recovery and Progress usable with persisted history
- Visual language feels Whoop-serious and Apple-quiet
- No AI required yet (hooks ready for Sprint 4)

---

## 6. Sprint 4 — Coach AI v1

### Goals
- Implement `src/business/coach/` orchestration
- Transport client in `services/` if network inference is used
- Today / Coach screens consume typed `CoachSuggestion` only
- Map AI outcomes → `animationIntent` (not mascot-specific)

### Exit criteria
- AI logic has **zero** presence in components
- Failures fall back safely
- Prompt/PII policy documented in module headers
- `AI_RULES.md` checklist passes on PR

---

## 7. Sprint 5 — Character & Habit Polish

### Goals
- Second Rive character pack proving skin swap without business changes
- Habit continuity (streak-like continuity without Duolingo loudness)
- Micro-interactions at 60fps; Reduce Motion support
- Empty/error premium states

### Exit criteria
- Character A ↔ B swap via assets/animation config only
- Habit cues feel encouraging, not carnival
- Motion budget validated on mid-tier devices

---

## 8. Sprint 6 — Hardening

### Goals
- Performance pass (JS fps, Rive cost, list virtualization where needed)
- Accessibility: contrast on glass, hit targets, screen reader labels
- Analytics events, crash reporting, secure storage for secrets/tokens
- Offline-tolerant session resume

### Exit criteria
- No P0 crashes on primary flows
- a11y smoke pass
- Privacy / data handling notes ready for store review

---

## 9. Sprint 7 — Beta

### Goals
- TestFlight + internal Android track
- Instrument feedback → issue triage
- Copy / localization prep (if launching bilingual)

### Exit criteria
- Beta cohort completes Today → Session → Done loop
- Critical bugs closed or waived with owners

---

## 10. Sprint 8 — Launch Candidate

### Goals
- Store screenshots & listing copy matching premium brand
- Paywall / account (only if product requires)
- Legal: privacy policy, terms, health disclaimer language
- Release candidate freeze

### Exit criteria
- RC signed builds
- Checklist signed for UI, AI placement, architecture
- Rollback / hotfix plan written

---

## 11. Sprint 9 — GA（正式上市）

### Goals
- Public App Store / Play release
- Monitoring dashboards live
- Hotfix channel reserved for launch week

### Exit criteria
- App publicly available
- Launch-week severity protocol staffed
- Postmortem notes scheduled after week one

---

## 12. Explicitly Deferred (Until Scheduled)

- Social feed / clubs
- Wear OS / advanced wearable full sync (beyond what Sprint 3–4 need)
- Marketplace of trainers
- Medical diagnostic claims
- Lottie or alternate character runtimes

---

## 13. Change Control

- Roadmap changes require updating this file in the same PR as scope changes
- Pulling work forward needs Product Principle check (`PRODUCT_RULES.md` Decision Gate)
- Engineering may split a sprint into smaller PRs but must not skip exit criteria

---

## 14. Immediate Next Action After Norms

When implementation is explicitly requested:

1. Start **Sprint 1** scaffolding only  
2. Do not invent features ahead of the sprint  
3. Keep compiling after every change  
4. Re-read Expo SDK 57 docs before adding Expo modules: https://docs.expo.dev/versions/v57.0.0/
