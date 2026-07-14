# ARCHITECTURE.md

# Beans AI Fitness App — Architecture

> Status: Canonical  
> Stack: React Native · Expo SDK 57 · TypeScript (strict)

---

## 1. Architectural Goals

- Clear separation of **UI**, **screens**, **business logic**, **services**, **assets**, and **animation**
- AI intelligence isolated to the **Business Logic Layer**
- Character / mascot animations swappable without rewriting product logic
- Incremental, compile-safe delivery on Expo SDK 57

---

## 2. Target Folder Structure

```text
BeansExpo/
├── app/                          # Expo Router entry (when adopted)
│   ├── _layout.tsx
│   ├── index.tsx
│   └── (tabs)/
│       └── ...
├── src/
│   ├── components/               # Component Layer (presentational / reusable UI)
│   │   ├── ui/                   # Primitives: Button, Text, GlassSurface, Spacer
│   │   ├── feedback/             # Toasts, empty states, loaders (no business rules)
│   │   └── domain/               # Domain-shaped UI shells (WorkoutCard shell, etc.)
│   ├── screens/                  # Screen Layer (composition only)
│   │   ├── today/
│   │   ├── session/
│   │   ├── recovery/
│   │   ├── progress/
│   │   ├── coach/
│   │   └── profile/
│   ├── business/                 # Business Logic Layer (rules, AI orchestration)
│   │   ├── workout/
│   │   ├── recovery/
│   │   ├── progress/
│   │   ├── coach/                # AI coaches, planners, recommendation engines
│   │   └── shared/               # Shared domain types & pure helpers
│   ├── services/                 # Services Layer (I/O adapters)
│   │   ├── api/
│   │   ├── storage/
│   │   ├── sensors/
│   │   ├── analytics/
│   │   └── notifications/
│   ├── animation/                # Animation Layer (Rive only)
│   │   ├── characters/           # Character controllers + Rive bindings
│   │   ├── transitions/          # Screen / micro motion wrappers
│   │   └── hooks/                # useRiveCharacter, playback helpers
│   ├── assets/                   # Code-facing asset indexes (typed exports)
│   │   ├── rive/
│   │   ├── images/
│   │   ├── fonts/
│   │   └── icons/
│   ├── theme/                    # Tokens: color, space, type, elevation, glass
│   ├── hooks/                    # App-wide UI hooks (no AI)
│   ├── navigation/               # Navigators / route types (if not exclusively in app/)
│   ├── types/                    # Cross-cutting TypeScript types
│   └── utils/                    # Pure utilities (no side effects preferred)
├── assets/                       # Static binaries (png, rive, fonts) — Expo root assets
├── docs/                         # Product & engineering norms (this folder)
├── App.tsx                       # Temporary bootstrap until Expo Router fully adopted
├── app.json
├── package.json
└── tsconfig.json
```

### Bootstrap note

Current repo is greenfield (`App.tsx` placeholder, no `src/` yet).  
**Target structure above is mandatory for all new work.** Do not invent parallel trees.

---

## 3. Layer Responsibilities

### 3.1 Component Layer (`src/components/`)

**Owns**

- Reusable visual building blocks
- Layout primitives and glass surfaces
- Props-driven rendering only

**Must**

- Stay under 300 lines per component file (see `CODING_RULES.md`)
- Accept data via props; emit events via callbacks
- Use theme tokens—no hard-coded one-off color sprawl

**Must not**

- Call AI APIs or contain coach decision logic
- Fetch remote data directly (prefer screens / business hooks)
- Embed Rive character product logic beyond presentational playback props

---

### 3.2 Screen Layer (`src/screens/`)

**Owns**

- Composition of components into a product surface
- Wiring local UI state (tabs, modal open, scroll)
- Calling business-layer hooks / controllers and mapping results to UI

**Must**

- Read like a storyboard: hierarchy, empty/loading/error, primary CTA
- Keep screen files thin; extract sections into components when growing

**Must not**

- Implement recommendation algorithms
- Contain prompt construction or model parsing
- Duplicate business rules already defined under `src/business/`

---

### 3.3 Business Logic Layer (`src/business/`)

**Owns**

- Domain rules (workout planning, recovery readiness interpretation, progress aggregation)
- **All AI orchestration** (prompts, tool selection, plan generation, safety filters)
- Pure functions preferred; side effects only via injected services

**Must**

- Expose typed public APIs (`createSessionPlan`, `evaluateRecovery`, `suggestNextAction`, …)
- Keep UI-agnostic: no `View`, no styles, no React Native components
- Document assumptions and failure modes in module headers when non-obvious

**Must not**

- Import from `src/components/` or `src/screens/`
- Depend on Rive assets or character skins
- Leak `any` or untyped model payloads into callers (see `CODING_RULES.md` / `AI_RULES.md`)

---

### 3.4 Services Layer (`src/services/`)

**Owns**

- Network clients, local storage, sensors, analytics, notifications
- Platform / Expo SDK adapters (`expo-secure-store`, sensors, etc.)
- Transport concerns, retries, serialization

**Must**

- Return typed DTOs
- Isolate third-party SDK details behind thin adapters
- Fail loudly with typed errors

**Must not**

- Encode product coaching policy (that belongs in business)
- Render UI
- Embed AI prompt templates (business owns prompts)

---

### 3.5 Assets Layer (`assets/` + `src/assets/`)

**Owns**

- Binary assets: images, fonts, icons, `.riv` files
- Typed indexes that map semantic names → require/import paths

**Rules**

- Prefer semantic names (`character.coach.idle`) over filenames in app code
- Character packs must be swappable by changing asset indexes + animation bindings, not business logic
- Do not check in oversized unpublished source files without product need

---

### 3.6 Animation Layer (`src/animation/`)

**Owns**

- Rive integration wrappers
- Character controllers (inputs, state machines, replaceable skins)
- Motion helpers for transitions that wrap Rive playback or Reanimated *layout* motion that does not replace Rive characters

**Hard constraint**

- **Character / coach expressive animation = Rive**
- **No Lottie dependency** (do not add `lottie-react-native` or equivalent)
- Characters must be replaceable: animation consumers talk to a stable controller interface, not a single `.riv` file

**Must not**

- Place AI decisions inside animation controllers
- Couple business outcomes to a specific mascot; map outcomes → abstract animation intents (`encourage`, `rest`, `celebrate`)

---

## 4. Dependency Direction (Strict)

```text
screens  →  components
screens  →  business
screens  →  animation (intents only)
business →  services
business →  types / utils
animation → assets
components → theme / assets (static)
services  → (Expo / native SDKs)
```

**Forbidden edges**

- `components` → `business` (AI / domain orchestration)
- `components` → `services` (network)
- `animation` → `business`
- `business` → `components` / `screens` / `animation`

---

## 5. State Ownership

| Concern | Owner |
|---------|--------|
| Ephemeral UI (modals, scroll) | Screen / local React state |
| Domain session / plan | Business layer + optional persisted store |
| Remote persistence | Services |
| Character playback | Animation layer |
| Theme | `src/theme/` |

Prefer simple, explicit state first. Introduce a global store only when multiple screens share mutating domain state with clear lifecycle.

---

## 6. Expo SDK 57 Alignment

- Follow versioned docs: https://docs.expo.dev/versions/v57.0.0/
- Prefer Expo-supported packages installed via `npx expo install`
- New navigation should target **Expo Router** under `app/` when scaffolding begins
- Glass / blur / haptics should use Expo-supported APIs where available (`expo-blur`, `expo-glass-effect`, `expo-haptics`, etc.) rather than ad-hoc native forks

---

## 7. Testing & Boundaries (Normative Intent)

- Business: unit-test pure domain + AI orchestration adapters with fixtures
- Services: contract tests / mocked I/O
- Components / screens: interaction tests only where critical; avoid snapshot addiction
- Animation: verify controller intent mapping; do not snapshot Rive frame buffers in CI

---

## 8. Change Policy

- Extend layers; do not collapse them “for speed”
- If a feature wants a new top-level folder, update this document first
- Temporary bootstrap (`App.tsx`) may remain until router migration completes; then delete dead roots
