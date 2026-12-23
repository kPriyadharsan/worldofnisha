# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Testing

The frontend test suite is split into two groups (31 test files total), using no extra test dependencies:

- **Vitest suites (8 files, 39 tests):** Files using `describe` / `it` / `expect` from `vitest`:
  - `src/core/map/routes.test.js`
  - `src/editor/editor.test.js`
  - `src/game/events/world/worldEvents.test.js`
  - `src/game/interaction/interaction.test.js`
  - `src/game/navigation/navigation.test.js`
  - `src/performance/performance.test.js`
  - `src/radar/radar.test.js`
  - `src/world/regions/regions.test.js`
- **Standalone Node.js scripts (23 files):** Legacy scripts using either custom inline `assert(...)` helpers (15 files under `src/core/`) or Node's built-in `assert` module (8 files under `src/game/`, `src/rendering/`, and `src/world/`). The canonical list lives in `scripts/node-tests.manifest.mjs`, which is shared by `vitest.config.js` (to exclude them from Vitest discovery) and `scripts/run-node-tests.mjs` (to execute each script in its own Node process).

### Commands

Run from `WebApp/Frontend`:

```bash
npm run test:vitest   # Run only Vitest suites (vitest run)
npm run test:node     # Run all 23 standalone Node.js scripts sequentially
npm test              # Run Vitest first, then standalone Node.js scripts
```

### Interpreting Failures

- **Vitest failure:** Reports the failing suite/assertion and exits nonzero; `npm test` stops before running the Node group.
- **Node script failure:** `run-node-tests.mjs` continues executing all remaining scripts, prints `[FAIL] <file> (exit <code>)` (or `[MISSING] <file> (file not found)` if a manifest entry is missing), summarizes passed/failed/missing counts, and exits `1`.
- **Timing sensitivity note:** `src/game/streaming/StreamingSystem.test.js` runs against the real 4 ms wall-clock `StreamingBudget` (`performance.now()`). Running it in its own Node process avoids Vitest worker contention, though heavy CPU spikes can still cause it to stop before all 25 cells are processed in one update.

