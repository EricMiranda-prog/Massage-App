import { useCallback, useEffect, useState } from 'react';

const PREFIX = 'alivio:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Armazenamento cheio ou bloqueado: o app continua funcionando sem salvar.
  }
}

/** Estado salvo no próprio aparelho. */
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  useEffect(() => write(key, value), [key, value]);
  return [value, setValue] as const;
}

/** Conjunto de ids salvo como lista. */
export function useStoredSet(key: string) {
  const [list, setList] = useStored<string[]>(key, []);
  const has = useCallback((id: string) => list.includes(id), [list]);
  const toggle = useCallback(
    (id: string) => setList((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])),
    [setList],
  );
  return { list, setList, has, toggle };
}
