import { useMemo } from 'react';
import { Clock, Droplets } from 'lucide-react';
import type { HourlyForecastItem } from '@/src/api/weather';
import { PokemonArtwork } from '@/src/components/PokemonArtwork';
import { WeatherIcon } from '@/src/components/WeatherIcon';
import { usePokemonBatch } from '@/src/hooks/use-pokemon';
import {
  assertNever,
  formatShortTemperature,
  resolveTemperatureFromCelsius,
  type TemperatureState,
  type TemperatureUnit,
} from '@/src/lib/temperature';
import { cn } from '@/src/lib/utils';

interface HourlyForecastProps {
  readonly items: readonly HourlyForecastItem[];
  readonly unit: TemperatureUnit;
  readonly onInspectPokemon: (tempState: TemperatureState, contextLabel: string) => void;
}

export function HourlyForecast({
  items,
  unit,
  onInspectPokemon,
}: HourlyForecastProps) {
  const resolvedItems = useMemo(
    () =>
      items.map((item) => ({
        item,
        tempState: resolveTemperatureFromCelsius(item.tempC, unit),
      })),
    [items, unit],
  );

  const dexNumbers = useMemo(() => {
    const ids: number[] = [];
    for (const entry of resolvedItems) {
      if (entry.tempState.kind !== 'zero') {
        ids.push(entry.tempState.dexNumber);
      }
    }
    return ids;
  }, [resolvedItems]);

  const pokemonMap = usePokemonBatch(dexNumbers);

  return (
    <section
      aria-labelledby="hourly-heading"
      className="rounded-xl border border-border bg-card"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2
          id="hourly-heading"
          className="inline-flex items-center gap-2 text-sm font-semibold text-foreground"
        >
          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Hourly forecast
        </h2>
        <span className="text-xs text-muted-foreground">Next 24 hours</span>
      </div>

      <div className="flex gap-1 overflow-x-auto px-3 py-3.5 scrollbar-thin">
        {resolvedItems.map(({ item, tempState }) => {
          const shortTemp = formatShortTemperature(tempState.displayValue, unit);
          const caption = (() => {
            switch (tempState.kind) {
              case 'zero':
                return 'Poké Ball';
              case 'negative':
              case 'positive': {
                const name = pokemonMap[tempState.dexNumber]?.name;
                return name ?? `#${tempState.dexNumber}`;
              }
              default:
                return assertNever(tempState);
            }
          })();

          const contextLabel = item.isNow
            ? 'Current hour'
            : `${item.hourLabel} forecast`;

          return (
            <button
              key={item.timeIso}
              type="button"
              onClick={() => onInspectPokemon(tempState, contextLabel)}
              aria-label={`${item.hourLabel}, ${shortTemp}, ${caption}${tempState.inverted ? ' inverted' : ''}`}
              className={cn(
                'flex w-[4.75rem] shrink-0 flex-col items-center gap-1.5 rounded-lg px-2 py-2.5 text-center transition-colors duration-150 cursor-pointer',
                'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                item.isNow && 'bg-secondary/80',
              )}
            >
              <span
                className={cn(
                  'text-xs font-medium whitespace-nowrap tabular-nums',
                  item.isNow ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {item.hourLabel}
              </span>

              <div className="flex h-6 flex-col items-center justify-center">
                <WeatherIcon
                  code={item.weatherCode}
                  isDay={item.isDay}
                  className="h-4 w-4"
                />
                {item.precipitationProbability >= 10 && (
                  <span className="inline-flex items-center text-[10px] font-mono text-sky-600 dark:text-sky-400 tabular-nums leading-none mt-0.5">
                    <Droplets className="h-2.5 w-2.5 mr-0.5" aria-hidden="true" />
                    {item.precipitationProbability}%
                  </span>
                )}
              </div>

              <PokemonArtwork
                tempState={tempState}
                pokemonName={
                  tempState.kind !== 'zero'
                    ? pokemonMap[tempState.dexNumber]?.name
                    : undefined
                }
                size="mini"
              />

              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {shortTemp}
              </span>

              <span className="w-full truncate text-[11px] text-muted-foreground">
                {caption}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
