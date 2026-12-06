import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Info,
  Ruler,
  Scale,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PokemonArtwork } from '@/src/components/PokemonArtwork';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Skeleton } from '@/src/components/ui/skeleton';
import { usePokemonDetail } from '@/src/hooks/use-pokemon';
import {
  assertNever,
  formatDexNumber,
  formatFullTemperature,
  formatTemperaturePairLabel,
  MAX_POKEDEX_NUMBER,
  type TemperatureState,
} from '@/src/lib/temperature';

export interface InspectedTemperature {
  readonly tempState: TemperatureState;
  readonly contextLabel: string;
}

interface PokemonDetailDialogProps {
  readonly selection: InspectedTemperature | null;
  readonly onOpenChange: (open: boolean) => void;
}

export function PokemonDetailDialog({
  selection,
  onOpenChange,
}: PokemonDetailDialogProps) {
  const dexNumber = (() => {
    if (!selection) return null;
    switch (selection.tempState.kind) {
      case 'zero':
        return null;
      case 'negative':
      case 'positive':
        return selection.tempState.dexNumber;
      default:
        return assertNever(selection.tempState);
    }
  })();

  const detailState = usePokemonDetail(dexNumber);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [cryState, setCryState] = useState<'idle' | 'playing' | 'error'>('idle');

  const stopAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
    }
    setCryState('idle');
  };

  useEffect(() => {
    stopAudio();
    return () => {
      stopAudio();
    };
  }, [dexNumber, selection]);

  const handleToggleCry = (cryUrl: string | null) => {
    if (!cryUrl) {
      setCryState('error');
      return;
    }

    if (cryState === 'playing') {
      stopAudio();
      return;
    }

    stopAudio();
    const audio = new Audio(cryUrl);
    audio.volume = 0.65;
    audioRef.current = audio;
    setCryState('playing');

    audio.addEventListener('ended', () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setCryState('idle');
      }
    });
    audio.addEventListener('error', () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setCryState('error');
      }
    });

    void audio.play().catch(() => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setCryState('error');
      }
    });
  };

  if (!selection) {
    return (
      <Dialog open={false} onOpenChange={onOpenChange}>
        <DialogContent />
      </Dialog>
    );
  }

  const { tempState, contextLabel } = selection;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {tempState.kind === 'zero' ? (
          <>
            <DialogHeader>
              <DialogTitle>
                {formatFullTemperature(tempState.displayValue, tempState.unit)} · Poké Ball
              </DialogTitle>
              <DialogDescription>{contextLabel}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <PokemonArtwork tempState={tempState} size="dialog" />
              <div className="space-y-1.5 max-w-sm">
                <p className="text-sm font-medium text-foreground">
                  No Pokémon occupies #000
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  The National Pokédex starts at #001 Bulbasaur. Whenever a displayed
                  temperature rounds to exactly{' '}
                  <span className="font-mono text-foreground">
                    {formatFullTemperature(0, tempState.unit)}
                  </span>
                  , PokéWeather shows a Poké Ball instead.
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="pr-8">
                {detailState.status === 'ready'
                  ? formatTemperaturePairLabel(tempState, detailState.detail.name)
                  : `${formatFullTemperature(tempState.displayValue, tempState.unit)} · ${formatDexNumber(tempState.dexNumber)}`}
              </DialogTitle>
              <DialogDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{contextLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  National Dex {formatDexNumber(tempState.dexNumber)}
                </span>
                {detailState.status === 'ready' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{detailState.detail.generationLabel}</span>
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            {/* Special rule notices */}
            {(tempState.inverted || tempState.isClamped) && (
              <div className="space-y-2">
                {tempState.inverted && (
                  <div className="flex items-start gap-2 rounded-lg border border-border bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
                    <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Negative temperature ({formatFullTemperature(tempState.displayValue, tempState.unit)}) matches{' '}
                      <span className="font-mono text-foreground">
                        {formatDexNumber(tempState.dexNumber)}
                      </span>{' '}
                      with color-inverted artwork.
                    </span>
                  </div>
                )}
                {tempState.isClamped && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Reading of <span className="font-mono">{tempState.rawDexNumber}</span> exceeds
                      the highest National Pokédex number and is clamped to{' '}
                      <span className="font-mono">#{MAX_POKEDEX_NUMBER}</span>.
                    </span>
                  </div>
                )}
              </div>
            )}

            {detailState.status === 'loading' && (
              <div className="space-y-5 py-2">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <Skeleton className="h-44 w-44 rounded-xl shrink-0" />
                  <div className="w-full space-y-2.5">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-9 w-32 mt-2" />
                  </div>
                </div>
                <div className="space-y-2.5 pt-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            )}

            {detailState.status === 'error' && (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <AlertCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
                <p className="text-sm font-medium text-foreground">
                  Could not load Pokédex entry
                </p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  {detailState.message}
                </p>
              </div>
            )}

            {detailState.status === 'ready' && (
              <div className="space-y-5">
                {/* Artwork + Overview + Cry */}
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  <div className="flex items-center justify-center rounded-xl border border-border bg-secondary/40 p-3 shrink-0">
                    <PokemonArtwork
                      tempState={tempState}
                      pokemonName={detailState.detail.name}
                      artworkUrl={detailState.detail.artworkUrl}
                      size="dialog"
                      className="h-36 w-36 sm:h-40 sm:w-40"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        {detailState.detail.genus}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {detailState.detail.types.join(' · ')}
                      </p>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {detailState.detail.flavorText}
                    </p>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <Button
                        variant={cryState === 'playing' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleToggleCry(detailState.detail.cryUrl)}
                        disabled={!detailState.detail.cryUrl}
                        aria-label={
                          cryState === 'playing'
                            ? `Stop ${detailState.detail.name} cry`
                            : `Play ${detailState.detail.name} cry`
                        }
                      >
                        {cryState === 'playing' ? (
                          <>
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                            Stop cry
                          </>
                        ) : detailState.detail.cryUrl ? (
                          <>
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Play cry
                          </>
                        ) : (
                          <>
                            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                            Cry unavailable
                          </>
                        )}
                      </Button>

                      {cryState === 'error' && (
                        <span className="text-xs text-muted-foreground">
                          Audio playback blocked or unavailable
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Specs row */}
                <div className="grid grid-cols-3 gap-3 border-y border-border py-3 text-xs">
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                      Height
                    </span>
                    <p className="font-mono text-sm font-medium text-foreground tabular-nums">
                      {detailState.detail.heightMeters.toFixed(1)} m
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                      Weight
                    </span>
                    <p className="font-mono text-sm font-medium text-foreground tabular-nums">
                      {detailState.detail.weightKg.toFixed(1)} kg
                    </p>
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <span className="text-muted-foreground">Abilities</span>
                    <p className="text-sm font-medium text-foreground truncate">
                      {detailState.detail.abilities
                        .map((a) => (a.isHidden ? `${a.name} (Hidden)` : a.name))
                        .join(', ')}
                    </p>
                  </div>
                </div>

                {/* Base stats */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Base stats</span>
                    <span className="font-mono tabular-nums">
                      Total{' '}
                      {detailState.detail.stats.reduce((sum, s) => sum + s.value, 0)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {detailState.detail.stats.map((stat) => {
                      const pct = Math.min(100, Math.round((stat.value / 200) * 100));
                      return (
                        <div
                          key={stat.key}
                          className="grid grid-cols-[4.5rem_2.25rem_1fr] items-center gap-3 text-xs"
                        >
                          <span className="text-muted-foreground">{stat.label}</span>
                          <span className="font-mono font-medium text-foreground text-right tabular-nums">
                            {stat.value}
                          </span>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-primary transition-[width] duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
