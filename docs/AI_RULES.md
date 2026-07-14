# AI_RULES.md

# Beans AI Fitness App — AI Rules

> Status: Canonical  
> Constraint: AI lives in the Business Logic Layer only

---

## 1. Core Law

**AI may only live in the Business Logic Layer (`src/business/`).**

**UI must not contain AI logic.**

This includes screens, components, animation controllers, and theme code.

---

## 2. What Counts as “AI Logic”

Any of the following is AI logic and is **forbidden** in UI layers:

- Prompt construction or template assembly
- Model / LLM / vision API calls
- Tool-calling orchestration
- Parsing / repairing model JSON into domain decisions
- Ranking workouts, suggesting loads, or adjusting plans via model output
- Safety / refusal policy for AI coaching content
- Embedding generation or vector retrieval orchestration
- “Smart” heuristics that silently call remote inference

UI may **display** AI-produced results. UI may not **decide** them.

---

## 3. Allowed Placement

```text
src/business/coach/          # Primary home for coaching AI
src/business/workout/        # AI-assisted planning (if model-backed)
src/business/recovery/       # AI-assisted readiness interpretation (if model-backed)
src/business/progress/       # AI-assisted insights (if model-backed)
src/business/shared/ai/      # Shared clients wrappers, prompt fragments, schemas
```

Services may provide **transport** only (e.g. `services/api/llmClient.ts` that sends bytes and returns raw/typed payloads).  
Interpretation, prompting, and product policy remain in **business**.

---

## 4. Forbidden Placement

| Location | AI logic |
|----------|----------|
| `src/components/**` | Forbidden |
| `src/screens/**` | Forbidden |
| `src/animation/**` | Forbidden |
| `src/theme/**` | Forbidden |
| `App.tsx` / route files | Forbidden beyond calling business APIs |
| Inline in StyleSheet / view trees | Forbidden |

### Anti-patterns

```tsx
// Forbidden in a screen/component
useEffect(() => {
  void fetch('https://api.openai.com/...', { ... });
}, []);
```

```ts
// Forbidden: prompt strings inside Button handlers in UI
onPress={() => completeWorkoutWithAiPrompt(userText)}
```

```ts
// Required: UI calls business
onPress={() => void coach.completeWorkout(sessionId)}
```

---

## 5. Contract Between UI and AI

Business AI modules expose **typed, UI-agnostic APIs**:

```ts
// Illustrative shape — implementation comes later
export type CoachSuggestion = {
  intent: 'train' | 'rest' | 'mobilize';
  title: string;
  rationale: string;
  animationIntent: 'encourage' | 'rest' | 'celebrate' | 'idle';
};

export function suggestNextAction(input: SuggestInput): Promise<CoachSuggestion>;
```

### Rules
- Return domain view models, not raw model transcripts (unless a dedicated debug surface exists)
- Map emotional / coach presence to **`animationIntent`** abstracts—never to a specific Rive file
- UI maps `animationIntent` → Animation Layer; AI never imports Rive

---

## 6. Safety & Product Trust

- AI output is **guidance**, not medical authority (see `PRODUCT_RULES.md`)
- Business layer applies safety filters before UI sees content
- Fail closed on unparseable model output: typed error → safe fallback suggestion
- Do not exfiltrate unnecessary personal health data to models; minimize payloads

---

## 7. Observability

- Log model latency, failure rate, and fallback rate in services/analytics adapters
- Do not log full prompts with PII in production by default
- Prefer structured event names owned by business (`coach.suggest.succeeded`)

---

## 8. Testing AI Business Modules

- Unit-test prompt builders and parsers with fixtures
- Mock the transport client in services; assert business decisions
- UI tests assert rendering of view models only—never model networking

---

## 9. Review Checklist (AI-related PR)

- [ ] No AI imports/calls from components or screens
- [ ] Prompts / orchestration under `src/business/`
- [ ] Transport-only code in `src/services/` if any
- [ ] Typed inputs/outputs; no `any`
- [ ] Animation receives abstract intents only
- [ ] Safety / fallback path defined
- [ ] Matches roadmap sprint permission

---

## 10. Future Character Swap

AI product behavior must remain valid when the Rive character skin changes.  
If a change requires editing prompts because a mascot name changed, the design is wrong—fix the abstraction.
