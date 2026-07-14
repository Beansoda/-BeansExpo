# CODING_RULES.md

# Beans AI Fitness App — Coding Rules

> Status: Canonical  
> Language: TypeScript (strict) · Runtime: Expo SDK 57 · RN 0.86

---

## 1. Absolute Rules

| Rule | Enforcement |
|------|-------------|
| **全程 TypeScript** | No new `.js` / `.jsx` app source. Config-only JS exceptions require justification. |
| **禁止 `any`** | Use `unknown`, generics, discriminated unions, or explicit interfaces. |
| **禁止 `@ts-ignore`** | Also ban `@ts-nocheck` and blanket `@ts-expect-error` without linked ticket + expiry comment. Prefer fixing types. |
| **每次修改需可編譯** | `tsc` / project typecheck must pass before handoff. Broken intermediates do not land. |
| **不可重寫已存在功能** | Extend or refactor surgically. Do not reimplement working modules “cleaner” unless tasked. |
| **每次只修改必要檔案** | No drive-by renames, no unrelated formatting sweeps, no bonus files. |
| **Component ≤ 300 lines** | Split UI; extract hooks/subcomponents. |
| **Logic 必須抽離** | Screens/components do not own domain/AI logic—push to `src/business/`. |

Violating any absolute rule is a blocking review failure.

---

## 2. TypeScript Standards

### Required `tsconfig` posture
- Keep `"strict": true` (already enabled in bootstrap `tsconfig.json`)
- Do not weaken `strict`, `noImplicitAny`, or related flags to “make it compile”

### Typing practices
- Prefer `interface` for object contracts; `type` for unions/tuples/mapped forms
- Narrow external payloads at service boundaries with validators (schema lib optional later)
- Export public types from domain modules; do not re-declare the same shape in UI
- Avoid `as` casts; when unavoidable, cast through `unknown` with a comment of why

### Forbidden patterns
```ts
// Forbidden
const data: any = await res.json();
// @ts-ignore
doSomething(broken);
```

```ts
// Required direction
const data: unknown = await res.json();
const session = parseSession(data); // typed result
```

---

## 3. File & Module Size

| Kind | Soft target | Hard limit |
|------|-------------|------------|
| React component (`.tsx` UI) | ≤ 200 lines | **300 lines** |
| Screen file | ≤ 250 lines | 300 lines (then extract sections) |
| Business module | Prefer focused files | Split by use-case when growth hurts review |
| Service adapter | Thin | One SDK / one concern |

If a component approaches 300 lines, extract before adding more features.

---

## 4. Logic Extraction

### Belongs in UI (components / screens)
- Rendering, layout, animation intent props
- Local ephemeral UI state
- Mapping already-decided view models to props

### Belongs in Business
- Workout / recovery / progress rules
- AI orchestration and decisioning
- Domain validation and plan generation

### Belongs in Services
- HTTP, storage, sensors, OS APIs

**Rule of thumb:** If it answers “what should the user do?” it is business logic—not a component.

---

## 5. Change Discipline

1. Read existing module before editing
2. Touch the smallest set of files that fulfills the task
3. Do not rewrite unrelated features to match a new style mid-task
4. Prefer additive APIs over breaking renames
5. Leave the tree compiling after every coherent change set
6. Do not commit secrets (`.env`, keys, credentials)

### Refactor policy
Refactors are allowed when required to place code in the correct layer or to stay under size limits.  
Refactors that redo working product behavior without a task are **not** allowed.

---

## 6. React / React Native Conventions

- Function components only
- Hooks at top level; no conditional hooks
- Styles via `StyleSheet.create` or theme-driven factories—no inline style sprawl for large trees
- Do not put AI calls inside `useEffect` in components; call business APIs from screens through business hooks/controllers
- Prefer Expo SDK packages via `npx expo install` for version alignment

### Dependencies
- Add libraries only when roadmap tasks need them
- Animation characters: Rive only—**never** add Lottie
- Avoid duplicate utilities already present in the repo

---

## 7. Naming

| Kind | Convention |
|------|------------|
| Components | `PascalCase.tsx` |
| Hooks | `useCamelCase.ts` |
| Business functions | `verbNoun` (`createPlan`, `evaluateReadiness`) |
| Types | `PascalCase` |
| Constants | `SCREAMING_SNAKE` or contextual `camelCase` enums |
| Files | Match primary export |

---

## 8. Imports & Layer Guards

- Absolute/aliased imports preferred once configured (`@/components/...`)
- Respect dependency direction in `ARCHITECTURE.md`
- No circular imports; extract shared types to `src/types` or `business/shared`

---

## 9. Error Handling

- Typed error results or thrown domain errors—pick one style per module family and stay consistent
- UI shows user-safe messages; raw exceptions stay logged via services
- Never swallow errors empty (`catch (e) {}`)

---

## 10. Comments & Docs

- Comment *why*, not *what*
- Do not add narrating comments for obvious code
- Update `docs/` when changing architecture, UI system, AI placement, or roadmap scope
- Do not create markdown files outside `docs/` unless explicitly tasked

---

## 11. Compilation Gate (Definition of Done)

A change is done only when:

1. TypeScript compiles under project config
2. App boots for the touched flow (or documented reason if env-blocked)
3. Absolute rules in §1 hold
4. Layer rules in `ARCHITECTURE.md` hold
5. No unrelated files modified

---

## 12. Agent / AI Coding Assistant Norms

When Cursor (or other agents) edits this repo:

- Follow all docs in `docs/`
- Read Expo SDK 57 docs before introducing Expo APIs: https://docs.expo.dev/versions/v57.0.0/
- Do not generate UI or features unless the user task explicitly requests implementation
- Prefer patching existing files over creating parallel implementations
