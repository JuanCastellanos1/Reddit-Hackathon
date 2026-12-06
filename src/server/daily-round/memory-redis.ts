import type { RoundRedis } from './store.ts';

export function memoryRedis(loseFirstResponse = false): RoundRedis {
  const strings = new Map<string, string>();
  const hashes = new Map<string, Map<string, string>>();
  return {
    get: async (key) => strings.get(key),
    set: async (key, value, options) => {
      if (!options?.nx || !strings.has(key)) strings.set(key, value);
    },
    hGetAll: async (key) => Object.fromEntries(hashes.get(key) ?? []),
    watch: async (key) => {
      const watched = strings.get(key);
      const commands: (() => void)[] = [];
      return {
        multi: async () => undefined,
        unwatch: async () => undefined,
        discard: async () => undefined,
        set: async (key, value) => { commands.push(() => strings.set(key, value)); },
        hIncrBy: async (key, field, value) => {
          commands.push(() => {
            const hash = hashes.get(key) ?? new Map<string, string>();
            hash.set(field, String(Number(hash.get(field) ?? 0) + value));
            hashes.set(key, hash);
          });
        },
        exec: async () => {
          if (strings.get(key) !== watched) return [];
          commands.forEach((command) => command());
          if (loseFirstResponse) {
            loseFirstResponse = false;
            throw new Error('Response lost after executing');
          }
          return ['OK', 1];
        },
      };
    },
  };
}
