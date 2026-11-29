/**
 * Cypress keeps only ONE handler per node event (after:run, after:screenshot, …), so two plugins
 * that listen to the same event would override each other. This wrapper collects the handlers and
 * registers one handler per event that calls all of them in order. `task` handlers are merged by
 * Cypress itself, so they are passed through.
 */
type Handler = (...args: unknown[]) => unknown;

export type CombinedOn = Cypress.PluginEvents & { flush: () => void };

export function combineEventHandlers(on: Cypress.PluginEvents): CombinedOn {
  const handlers = new Map<string, Handler[]>();

  const collect = ((event: string, handler: Handler) => {
    if (event === 'task') {
      (on as unknown as (e: string, h: Handler) => void)(event, handler);
      return;
    }
    handlers.set(event, [...(handlers.get(event) ?? []), handler]);
  }) as unknown as CombinedOn;

  collect.flush = () => {
    for (const [event, list] of handlers) {
      (on as unknown as (e: string, h: Handler) => void)(event, async (...args: unknown[]) => {
        let result: unknown;
        for (const handler of list) {
          const value = await handler(...args);
          if (value !== undefined) {
            result = value;
            // before:browser:launch hands the (changed) launch options to the next handler
            if (event === 'before:browser:launch') args[1] = value;
          }
        }
        return result;
      });
    }
  };
  return collect;
}
