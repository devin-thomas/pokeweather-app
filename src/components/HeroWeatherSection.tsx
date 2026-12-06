import { Droplets, Sunrise, Sunset, Wind } from 'lucide-react';
import type { WeatherForecast } from '@/src/api/weather';
import { TemperaturePokemonCard } from '@/src/components/TemperaturePokemonCard';
import { formatCitySubtitle } from '@/src/lib/cities';
import {
  formatFullTemperature,
  resolveTemperatureFromCelsius,
  type TemperatureState,
  type TemperatureUnit,
} from '@/src/lib/temperature';

interface HeroWeatherSectionProps {
  readonly forecast: WeatherForecast;
  readonly unit: TemperatureUnit;
  readonly onInspectPokemon: (tempState: TemperatureState, contextLabel: string) => void;
}

export function HeroWeatherSection({
  forecast,
  unit,
  onInspectPokemon,
}: HeroWeatherSectionProps) {
  const currentState = resolveTemperatureFromCelsius(forecast.currentTempC, unit);
  const highState = resolveTemperatureFromCelsius(forecast.todayHighC, unit);
  const lowState = resolveTemperatureFromCelsius(forecast.todayLowC, unit);
  const feelsLikeState = resolveTemperatureFromCelsius(forecast.feelsLikeC, unit);
  const subtitle = formatCitySubtitle(forecast.location);

  const windDisplay =
    unit === 'F'
      ? `${Math.round(forecast.windSpeedKmh * 0.621371)} mph`
      : `${forecast.windSpeedKmh} km/h`;

  return (
    <section aria-labelledby="city-heading" className="space-y-4">
      {/* City header & atmospheric metadata (clean unboxed typographic metadata) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h1
              id="city-heading"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground text-balance"
            >
              {forecast.location.name}
            </h1>
            {subtitle && (
              <span className="text-sm text-muted-foreground">{subtitle}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="tabular-nums">
              Feels like {formatFullTemperature(feelsLikeState.displayValue, unit)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              Humidity {forecast.humidityPercent}%
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Wind className="h-3.5 w-3.5" aria-hidden="true" />
              Wind {windDisplay}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
            {forecast.sunriseLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Sunset className="h-3.5 w-3.5" aria-hidden="true" />
            {forecast.sunsetLabel}
          </span>
        </div>
      </div>

      {/* Triad: Current (dominant focal anchor), Today's High, Today's Low */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <TemperaturePokemonCard
          role="current"
          tempState={currentState}
          weatherCode={forecast.weatherCode}
          isDay={forecast.isDay}
          onInspect={onInspectPokemon}
          className="lg:col-span-6"
        />
        <TemperaturePokemonCard
          role="high"
          tempState={highState}
          onInspect={onInspectPokemon}
          className="lg:col-span-3"
        />
        <TemperaturePokemonCard
          role="low"
          tempState={lowState}
          onInspect={onInspectPokemon}
          className="lg:col-span-3"
        />
      </div>
    </section>
  );
}
