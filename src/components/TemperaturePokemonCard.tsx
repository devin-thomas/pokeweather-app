import { ArrowDown, ArrowUp, ArrowUpRight, Info, Thermometer } from 'lucide-react';
import { PokemonArtwork } from '@/src/components/PokemonArtwork';
import { WeatherIcon } from '@/src/components/WeatherIcon';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { usePokemonSummary } from '@/src/hooks/use-pokemon';
import {
  assertNever,
  formatDexNumber,
  formatFullTemperature,
  formatShortTemperature,
  formatTemperaturePairLabel,
  MAX_POKEDEX_NUMBER,
  type TemperatureState,
} from '@/src/lib/temperature';
import { getWeatherCondition } from '@/src/lib/weather-codes';
import { cn } from '@/src/lib/utils';

export type TemperatureCardRole = 'current' | 'high' | 'low';

interface TemperaturePokemonCardProps {
  readonly role: TemperatureCardRole;
  readonly tempState: TemperatureState;
  readonly weatherCode?: number;
  readonly isDay?: boolean;
  readonly onInspect: (tempState: TemperatureState, contextLabel: string) => void;
  readonly className?: string;
}

function getRoleMeta(role: TemperatureCardRole): {
  readonly title: string;
  readonly contextLabel: string;
} {
  switch (role) {
    case 'current':
      return { title: 'Current', contextLabel: 'Current temperature' };
    case 'high':
      return { title: "Today's high", contextLabel: "Today's high temperature" };
    case 'low':
      return { title: "Today's low", contextLabel: "Today's low temperature" };
    default:
      return assertNever(role);
  }
}

export function TemperaturePokemonCard({
  role,
  tempState,
  weatherCode,
  isDay = true,
  onInspect,
  className,
}: TemperaturePokemonCardProps) {
  const pokemonState = usePokemonSummary(tempState);
  const { title, contextLabel } = getRoleMeta(role);
  const isHero = role === 'current';

  const pokemonName =
    pokemonState.status === 'ready' ? pokemonState.pokemon.name : null;
  const artworkUrl =
    pokemonState.status === 'ready' ? pokemonState.pokemon.artworkUrl : undefined;
  const pairLabel = formatTemperaturePairLabel(tempState, pokemonName);

  const condition =
    weatherCode !== undefined ? getWeatherCondition(weatherCode, isDay) : null;

  const dexMeta = (() => {
    switch (tempState.kind) {
      case 'zero':
        return 'National Dex starts at #001';
      case 'negative':
      case 'positive': {
        const numberText = formatDexNumber(tempState.dexNumber);
        if (pokemonState.status === 'ready') {
          return `${numberText} · ${pokemonState.pokemon.types.join(' / ')}`;
        }
        return numberText;
      }
      default:
        return assertNever(tempState);
    }
  })();

  const isClamped =
    tempState.kind !== 'zero' && tempState.isClamped;
  const rawDex = tempState.kind !== 'zero' ? tempState.rawDexNumber : 0;

  return (
    <button
      type="button"
      onClick={() => onInspect(tempState, contextLabel)}
      aria-label={`${contextLabel}: ${pairLabel}. Open Pokédex details.`}
      className={cn(
        'group relative flex w-full flex-col justify-between rounded-xl border border-border bg-card p-5 text-left transition-colors duration-150 cursor-pointer',
        'hover:border-ring/50 hover:bg-card/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      {/* Top row: Role label + inspect affordance */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          {role === 'current' && <Thermometer className="h-3.5 w-3.5 text-primary" aria-hidden="true" />}
          {role === 'high' && <ArrowUp className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" aria-hidden="true" />}
          {role === 'low' && <ArrowDown className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />}
          <span>{title}</span>
          {condition && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-foreground/80">
                <WeatherIcon code={weatherCode!} isDay={isDay} className="h-3.5 w-3.5" />
                {condition.label}
              </span>
            </>
          )}
        </span>
        <ArrowUpRight
          className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground shrink-0"
          aria-hidden="true"
        />
      </div>

      {/* Main content */}
      {isHero ? (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight text-foreground tabular-nums leading-none">
              {formatFullTemperature(tempState.displayValue, tempState.unit)}
            </div>

            <div className="space-y-1 pt-1">
              {pokemonState.status === 'loading' ? (
                <Skeleton className="h-5 w-44" />
              ) : (
                <p className="text-base font-medium text-foreground truncate">
                  {pairLabel}
                </p>
              )}
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {dexMeta}
              </p>
            </div>
          </div>

          <PokemonArtwork
            tempState={tempState}
            pokemonName={pokemonName ?? undefined}
            artworkUrl={artworkUrl}
            size="hero"
          />
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-foreground tabular-nums leading-none">
              {formatFullTemperature(tempState.displayValue, tempState.unit)}
            </div>
            {pokemonState.status === 'loading' ? (
              <Skeleton className="h-4 w-28" />
            ) : (
              <p className="text-sm font-medium text-foreground truncate">
                {pairLabel}
              </p>
            )}
            <p className="font-mono text-xs text-muted-foreground tabular-nums truncate">
              {dexMeta}
            </p>
          </div>

          <PokemonArtwork
            tempState={tempState}
            pokemonName={pokemonName ?? undefined}
            artworkUrl={artworkUrl}
            size="card"
          />
        </div>
      )}

      {/* Special state notes (inverted / zero / clamped) */}
      {(tempState.kind === 'negative' || tempState.kind === 'zero' || isClamped) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
          {tempState.kind === 'negative' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1 text-foreground/80">
                  <Info className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                  Color inverted for {formatShortTemperature(tempState.displayValue, tempState.unit)}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                Negative temperatures match the absolute Pokédex number with inverted artwork colors.
              </TooltipContent>
            </Tooltip>
          )}
          {tempState.kind === 'zero' && (
            <span className="inline-flex items-center gap-1 text-foreground/80">
              <Info className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              Exactly 0 displays a Poké Ball
            </span>
          )}
          {isClamped && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                  <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Clamped from {rawDex} to #{MAX_POKEDEX_NUMBER}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                The National Pokédex currently ends at #{MAX_POKEDEX_NUMBER}. Readings above {MAX_POKEDEX_NUMBER} are clamped to #{MAX_POKEDEX_NUMBER}.
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      )}
    </button>
  );
}
