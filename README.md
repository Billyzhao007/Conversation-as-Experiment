# Conversation-as-Experiment (CaE)

A research workbench for running "what if" experiments on multi-turn LLM conversations.

CaE treats a conversation as a causal chain. Fork at any turn, change one variable (the wording of a question, the tone, the framing), and let each branch continue on its own. Then compare where the branches diverge.

| Experiment term | In CaE |
|---|---|
| Condition | a branch |
| Independent variable | what changed at the fork point |
| Outcome | the conversation that follows |
| Observation | side-by-side comparison and analysis |

> **Status:** UI prototype (Next.js). The headless, tested core, with synthetic evals for diagnosis and merge, now lives in **[branching-dialogue](https://github.com/Billyzhao007/branching-dialogue)**.

## Features

- **Conversation DAG.** A React Flow graph with one node per turn. Branches share the prefix up to their fork point.
- **Branch isolation.** A turn's prompt is built only from its own ancestor chain (`src/engines/contextManager.ts`), so one condition never sees another.
- **Multi-way fork.** Generate several alternative continuations from one turn in parallel.
- **Comparison.** An LLM produces a side-by-side semantic diff and summary of two branches.
- **Binary-search diagnosis.** Mark a good turn, a later bad turn, and describe the issue. An LLM judge checks the midpoint turn and the interval halves each time, so the first turn showing the issue is found in about log2(n) judge calls.
- **Cross-branch consistency.** Flags factual contradictions between branches.
- **Auto-branch suggestions.** After the first exchange, the app proposes useful fork points.
- **Annotations and search.** Turns are summarized in the background, and full-text search runs across all branches.

### Server routes (`src/app/api/`)

Six routes call Azure OpenAI. Five of them use JSON mode (`response_format: json_object`); `chat` returns free text.

| Route | Purpose |
|---|---|
| `chat` | conversation completion |
| `annotate` | per-turn summaries and labels |
| `compare` | semantic comparison of two branches |
| `diagnose` | judge one turn during binary search |
| `consistency` | cross-branch fact contradictions |
| `auto-branch` | suggest fork points |

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Put your Azure OpenAI settings in `.env.local`, which is ignored by git:

```
AZURE_OPENAI_ENDPOINT=https://your-endpoint.openai.azure.com/
AZURE_OPENAI_API_KEY=your-api-key
AZURE_OPENAI_DEPLOYMENT=your-deployment-name
AZURE_OPENAI_API_VERSION=2024-10-01-preview
```

## Layout

```
src/
├── app/api/        six LLM routes (above)
├── components/     conversation panel, DAG view, analysis panel, dialogs
├── engines/        context building, annotation, diff, multi-fork,
│                   auto-branch, diagnosis, search
├── store/          Zustand conversation graph
└── types/
```

## Known limitations

- There are no automated tests. Testing happens in [branching-dialogue](https://github.com/Billyzhao007/branching-dialogue).
- Diagnosis assumes the issue persists once it appears. A failed judge call counts as "bad". `temperature` is accepted by `callLLM` but not sent. branching-dialogue fixes these last two.
- JSON mode only guarantees well-formed JSON. Responses are not checked against a schema.
- `TransplantPreview` is defined, but nothing in the UI opens it.

## License

[MIT](LICENSE)
