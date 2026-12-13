import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { Meta } from '../lib/types';

const MetaContext = createContext<Meta | null>(null);

export function MetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  useEffect(() => {
    let alive = true;
    const load = (attempt = 0) =>
      api
        .get<Meta>('/meta')
        .then((m) => alive && setMeta(m))
        .catch(() => alive && attempt < 4 && setTimeout(() => load(attempt + 1), 1500 * (attempt + 1)));
    load();
    return () => {
      alive = false;
    };
  }, []);
  return <MetaContext.Provider value={meta}>{children}</MetaContext.Provider>;
}

/** Profession vocabularies served by the API (null while loading). */
export const useMeta = () => useContext(MetaContext);
