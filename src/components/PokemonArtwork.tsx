import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { getOfficialArtworkUrl, getSpriteUrl } from '@/src/api/pokemon';
import { PokeballGraphic } from '@/src/components/PokeballGraphic';
import {
  assertNever,
  formatDexNumber,
  type TemperatureState,
} from '@/src/lib/temperature';
import { cn } from '@/src/lib/utils';

interface PokemonArtworkProps {
  readonly tempState: TemperatureState;
  readonly pokemonName?: string;
  readonly artworkUrl?: string;
  readonly size: 'hero' | 'card' | 'mini' | 'dialog';
  readonly className?: string;
}

const SIZE_CLASSES: Readonly<Record<PokemonArtworkProps['size'], string>> = {
  hero: 'h-36 w-36 sm:h-44 sm:w-44',
  card: 'h-24 w-24 sm:h-28 sm:w-28',
  mini: 'h-9 w-9',
  dialog: 'h-44 w-44 sm:h-52 sm:w-52',
};

export function PokemonArtwork({
  tempState,
  pokemonName,
  artworkUrl,
  size,
  className,
}: PokemonArtworkProps) {
  const prefersReducedMotion = useReducedMotion();
  const [fallbackLevel, setFallbackLevel] = useState<0 | 1 | 2>(0);

  const transitionKey = (() => {
    switch (tempState.kind) {
      case 'zero':
        return 'zero-pokeball';
      case 'negative':
        return `neg-${tempState.dexNumber}`;
      case 'positive':
        return `pos-${tempState.dexNumber}`;
      default:
        return assertNever(tempState);
    }
  })();

  useEffect(() => {
    setFallbackLevel(0);
  }, [transitionKey, artworkUrl]);

  const containerClass = cn(
    'relative flex items-center justify-center shrink-0 select-none',
    SIZE_CLASSES[size],
    className,
  );

  const renderVisual = () => {
    switch (tempState.kind) {
      case 'zero':
        return (
          <PokeballGraphic
            className={cn(
              size === 'mini' ? 'h-7 w-7' : 'h-[82%] w-[82%]',
            )}
          />
        );
      case 'negative':
      case 'positive': {
        const primarySrc =
          size === 'mini'
            ? getSpriteUrl(tempState.dexNumber)
            : artworkUrl ?? getOfficialArtworkUrl(tempState.dexNumber);
        const secondarySrc =
          size === 'mini'
            ? getOfficialArtworkUrl(tempState.dexNumber)
            : getSpriteUrl(tempState.dexNumber);

        if (fallbackLevel === 2) {
          return (
            <div className="flex h-full w-full items-center justify-center rounded-xl border border-border bg-secondary text-center">
              <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                {formatDexNumber(tempState.dexNumber)}
              </span>
            </div>
          );
        }

        const src = fallbackLevel === 0 ? primarySrc : secondarySrc;
        const label = pokemonName
          ? `${pokemonName}${tempState.inverted ? ' (color inverted)' : ''}`
          : `Pokémon ${formatDexNumber(tempState.dexNumber)}${tempState.inverted ? ' (color inverted)' : ''}`;

        return (
          <img
            src={src}
            alt={label}
            referrerPolicy="no-referrer"
            loading={size === 'mini' ? 'lazy' : 'eager'}
            onError={() => {
              setFallbackLevel((prev) => (prev === 0 ? 1 : 2));
            }}
            className={cn(
              'h-full w-full object-contain transition-[filter] duration-200',
              tempState.inverted && 'invert',
            )}
          />
        );
      }
      default:
        return assertNever(tempState);
    }
  };

  return (
    <div className={containerClass}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={transitionKey}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="flex h-full w-full items-center justify-center"
        >
          {renderVisual()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
