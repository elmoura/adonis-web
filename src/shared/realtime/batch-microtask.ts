/**
 * Agrupa chamadas de alta frequência num único flush no próximo microtask.
 */
export function createMicrotaskBatcher<T>(flushFn: (items: T[]) => void) {
  let pending: T[] = [];
  let scheduled = false;

  return {
    push(item: T) {
      pending.push(item);
      if (scheduled) {
        return;
      }
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        const batch = pending;
        pending = [];
        if (batch.length > 0) {
          flushFn(batch);
        }
      });
    },
  };
}
