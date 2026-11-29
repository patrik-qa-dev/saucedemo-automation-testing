/**
 * State shared between the support file (support/e2e.ts – global hooks) and the spec files.
 *
 * Cypress bundles the support file and every spec SEPARATELY, so a module-level variable would exist
 * twice: the spec would write one copy and the global afterEach would read the other. Both bundles run
 * in the same browser window, so the state lives on `globalThis`.
 */
export interface TestState {
  /** The known bug test that is running (set by itKnownBug). */
  expectedFailure?: { bugIds: string; error?: string };
  /** Snapshot names compared in the running test – their diff images go into the report. */
  comparedSnapshots: string[];
}

const holder = globalThis as typeof globalThis & { __saucedemoTestState?: TestState };

export const testState: TestState = (holder.__saucedemoTestState ??= { comparedSnapshots: [] });
