import { useMemo } from 'react';
import { CalendarDays, Droplets } from 'lucide-react';
import type { DailyForecastItem } from '@/src/api/weather';
import { PokemonArtwork } from '@/src/components/PokemonArtwork';
import { WeatherIcon } from '@/src/components/WeatherIcon';
import { usePokemonBatch } from '@/src/hooks/use-pokemon';
import {
  formatShortTemperature,
  resolveTemperatureFromCelsius,
  type TemperatureState,
  type TemperatureUnit,
} from '@/src/lib/temperature';
import { cn } from '@/src/lib/utils';

interface DailyForecastProps {
  readonly items: readonly DailyForecastItem[];
  readonly unit: TemperatureUnit;
  readonly onInspectPokemon: (tempState: TemperatureState, contextLabel: string) => void;
}

export function DailyForecast({
  items,
  unit,
  onInspectPokemon,
}: DailyForecastProps) {
  const resolvedDays = useMemo(
    () =>
      items.map((day) => ({
        day,
        lowState: resolveTemperatureFromCelsius(day.lowC, unit),
        highState: resolveTemperatureFromCelsius(day.highC, unit),
      })),
    [items, unit],
  );

  const { weekMin, weekMax } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const entry of resolvedDays) {
      if (entry.lowState.displayValue < min) min = entry.lowState.displayValue;
      if (entry.highState.displayValue > max) max = entry.highState.displayValue;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) {
      return { weekMin: 0, weekMax: 1 };
    }
    return { weekMin: min, weekMax: max };
  }, [resolvedDays]);

  const dexNumbers = useMemo(() => {
    const ids: number[] = [];
    for (const entry of resolvedDays) {
      if (entry.lowState.kind !== 'zero') ids.push(entry.lowState.dexNumber);
      if (entry.highState.kind !== 'zero') ids.push(entry.highState.dexNumber);
    }
    return ids;
  }, [resolvedDays]);

  const pokemonMap = usePokemonBatch(dexNumbers);
  const span = Math.max(1, weekMax - weekMin);

  return (
    <section
      aria-labelledby="daily-heading"
      className="h-full rounded-xl border border-border bg-card flex flex-col"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2
          id="daily-heading"
          className="inline-flex items-center gap-2 text-sm font-semibold text-foreground"
        >
          <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          7-day forecast
        </h2>
        <span className="text-xs text-muted-foreground">Tap a Pokémon to inspect</span>
      </div>

      <div className="divide-y divide-border px-3 sm:px-5">
        {resolvedDays.map(({ day, lowState, highState }) => {
          const leftPercent = ((lowState.displayValue - weekMin) / span) * 100;
          const widthPercent = Math.max(
            6,
            ((highState.displayValue - lowState.displayValue) / span) * 100,
          );

          const lowName =
            lowState.kind === 'zero'
              ? 'Poké Ball'
              : pokemonMap[lowState.dexNumber]?.name ?? `#${lowState.dexNumber}`;
          const highName =
            highState.kind === 'zero'
              ? 'Poké Ball'
              : pokemonMap[highState.dexNumber]?.name ?? `#${highState.dexNumber}`;

          return (
            <div
              key={day.dateIso}
              className="grid grid-cols-[3rem_1.75rem_1fr] sm:grid-cols-[4.25rem_3.25rem_1fr] items-center gap-1.5 sm:gap-3 py-2.5"
            >
              {/* Day label */}
              <span
                className={cn(
                  'text-xs sm:text-sm font-medium whitespace-nowrap',
                  day.isToday ? 'text-primary' : 'text-foreground',
                )}
              >
                {day.dayLabel}
              </span>

              {/* Condition & precip */}
              <div className="flex flex-col items-center justify-center">
                <WeatherIcon code={day.weatherCode} isDay className="h-4 w-4" />
                {day.precipitationProbability >= 10 && (
                  <span className="inline-flex items-center font-mono text-[10px] text-sky-600 dark:text-sky-400 tabular-nums mt-0.5">
                    <Droplets className="h-2.5 w-2.5 mr-0.5 hidden sm:inline" aria-hidden="true" />
                    {day.precipitationProbability}%
                  </span>
                )}
              </div>

              {/* Low Pokémon + range bar + High Pokémon */}
              <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onInspectPokemon(lowState, `${day.dayLabel} low`)}
                  aria-label={`${day.dayLabel} low ${formatShortTemperature(lowState.displayValue, unit)}: ${lowName}`}
                  className="inline-flex items-center gap-1 sm:gap-1.5 rounded-md px-1 sm:px-1.5 py-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0 cursor-pointer"
                >
                  <PokemonArtwork
                    tempState={lowState}
                    pokemonName={lowName}
                    size="mini"
                    className="h-7 w-7"
                  />
                  <span className="font-mono text-xs sm:text-sm text-muted-foreground tabular-nums whitespace-nowrap min-w-[2.5rem] sm:min-w-[3rem] text-right">
                    {formatShortTemperature(lowState.displayValue, unit)}
                  </span>
                </button>

                {/* Range bar */}
                <div
                  className="relative h-1.5 flex-1 rounded-full bg-secondary overflow-hidden min-w-[1.5rem]"
                  aria-hidden="true"
                >
                  <div
                    className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-500 via-primary to-amber-500"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${Math.min(100 - leftPercent, widthPercent)}%`,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onInspectPokemon(highState, `${day.dayLabel} high`)}
                  aria-label={`${day.dayLabel} high ${formatShortTemperature(highState.displayValue, unit)}: ${highName}`}
                  className="inline-flex items-center gap-1 sm:gap-1.5 rounded-md px-1 sm:px-1.5 py-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0 cursor-pointer"
                >
                  <span className="font-mono text-xs sm:text-sm font-medium text-foreground tabular-nums whitespace-nowrap min-w-[2.5rem] sm:min-w-[3rem] text-left">
                    {formatShortTemperature(highState.displayValue, unit)}
                  </span>
                  <PokemonArtwork
                    tempState={highState}
                    pokemonName={highName}
                    size="mini"
                    className="h-7 w-7"
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
