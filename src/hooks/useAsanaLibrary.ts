import { useCallback, useEffect, useState } from 'react';
import type { AsanaLibraryManifest } from '../types/asanaLibrary';

export interface UseAsanaLibraryResult {
  library: AsanaLibraryManifest | null;
  loading: boolean;
  error: Error | null;
  reload: () => void;
}

export function isValidAsanaLibrary(value: unknown): value is AsanaLibraryManifest {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AsanaLibraryManifest>;
  if (typeof candidate.version !== 'string') return false;
  if (!candidate.brandPalette || typeof candidate.brandPalette.background !== 'string') {
    return false;
  }
  if (!candidate.hero || typeof candidate.hero.poster !== 'string') return false;
  if (!Array.isArray(candidate.categories)) return false;
  if (!Array.isArray(candidate.asanas) || candidate.asanas.length === 0) return false;

  return candidate.asanas.every(
    (asana) =>
      Boolean(asana) &&
      typeof asana.id === 'string' &&
      typeof asana.sanskritName === 'string' &&
      typeof asana.englishName === 'string' &&
      Boolean(asana.media) &&
      typeof asana.media.poster === 'string' &&
      Array.isArray(asana.steps)
  );
}

/**
 * Fetches and validates `public/scroll-media/library.json` with abort-safe cleanup.
 */
export function useAsanaLibrary(
  url = '/scroll-media/library.json'
): UseAsanaLibraryResult {
  const [library, setLibrary] = useState<AsanaLibraryManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => {
    setNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal, credentials: 'same-origin' })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load asana library (HTTP ${response.status}).`);
        }
        return (await response.json()) as unknown;
      })
      .then((data) => {
        if (cancelled) return;
        if (!isValidAsanaLibrary(data)) {
          throw new Error('Asana library manifest failed schema validation.');
        }
        setLibrary(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url, nonce]);

  return { library, loading, error, reload };
}
