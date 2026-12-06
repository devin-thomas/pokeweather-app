import { useEffect, useMemo, useState } from 'react';
import {
  fetchPokemonDetail,
  fetchPokemonSummary,
  type PokemonDetail,
  type PokemonSummary,
} from '@/src/api/pokemon';
import { assertNever, type TemperatureState } from '@/src/lib/temperature';

export type PokemonSummaryState =
  | { readonly status: 'zero' }
  | { readonly status: 'loading'; readonly dexNumber: number }
  | { readonly status: 'ready'; readonly pokemon: PokemonSummary }
  | { readonly status: 'error'; readonly dexNumber: number; readonly message: string };

export function usePokemonSummary(tempState: TemperatureState): PokemonSummaryState {
  const dexNumber = useMemo<number | null>(() => {
    switch (tempState.kind) {
      case 'zero':
        return null;
      case 'negative':
      case 'positive':
        return tempState.dexNumber;
      default:
        return assertNever(tempState);
    }
  }, [tempState]);

  const [state, setState] = useState<PokemonSummaryState>(() =>
    dexNumber === null ? { status: 'zero' } : { status: 'loading', dexNumber },
  );

  useEffect(() => {
    if (dexNumber === null) {
      setState({ status: 'zero' });
      return;
    }

    let cancelled = false;
    setState({ status: 'loading', dexNumber });

    fetchPokemonSummary(dexNumber)
      .then((pokemon) => {
        if (!cancelled) {
          setState({ status: 'ready', pokemon });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            dexNumber,
            message:
              error instanceof Error ? error.message : 'Unable to load Pokédex entry.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dexNumber]);

  return state;
}

export type PokemonDetailState =
  | { readonly status: 'idle' }
  | { readonly status: 'loading'; readonly dexNumber: number }
  | { readonly status: 'ready'; readonly detail: PokemonDetail }
  | { readonly status: 'error'; readonly dexNumber: number; readonly message: string };

export function usePokemonDetail(dexNumber: number | null): PokemonDetailState {
  const [state, setState] = useState<PokemonDetailState>({ status: 'idle' });

  useEffect(() => {
    if (dexNumber === null) {
      setState({ status: 'idle' });
      return;
    }

    let cancelled = false;
    setState({ status: 'loading', dexNumber });

    fetchPokemonDetail(dexNumber)
      .then((detail) => {
        if (!cancelled) {
          setState({ status: 'ready', detail });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            dexNumber,
            message:
              error instanceof Error ? error.message : 'Unable to load Pokédex details.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dexNumber]);

  return state;
}

export function usePokemonBatch(
  dexNumbers: readonly number[],
): Readonly<Record<number, PokemonSummary>> {
  const uniqueKey = useMemo(() => {
    const unique = Array.from(new Set(dexNumbers)).sort((a, b) => a - b);
    return unique.join(',');
  }, [dexNumbers]);

  const [map, setMap] = useState<Record<number, PokemonSummary>>({});

  useEffect(() => {
    if (!uniqueKey) {
      return;
    }
    const ids = uniqueKey
      .split(',')
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0);

    let cancelled = false;

    for (const id of ids) {
      void fetchPokemonSummary(id)
        .then((summary) => {
          if (!cancelled) {
            setMap((prev) => {
              if (prev[id]?.id === summary.id) {
                return prev;
              }
              return { ...prev, [id]: summary };
            });
          }
        })
        .catch(() => {
          // Individual sprite fallbacks handle failed summary calls gracefully
        });
    }

    return () => {
      cancelled = true;
    };
  }, [uniqueKey]);

  return map;
}
