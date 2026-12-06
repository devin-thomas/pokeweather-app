import { useCallback, useState } from 'react';
import { AlertCircle, Loader2, LocateFixed, Search, X } from 'lucide-react';
import { AppHeader } from '@/src/components/AppHeader';
import { CityChips } from '@/src/components/CityChips';
import { CitySearchDialog } from '@/src/components/CitySearchDialog';
import { DailyForecast } from '@/src/components/DailyForecast';
import { HeroWeatherSection } from '@/src/components/HeroWeatherSection';
import { HourlyForecast } from '@/src/components/HourlyForecast';
import {
  PokemonDetailDialog,
  type InspectedTemperature,
} from '@/src/components/PokemonDetailDialog';
import { TemperatureDial } from '@/src/components/TemperatureDial';
import { WeatherErrorState } from '@/src/components/WeatherErrorState';
import { WeatherSkeleton } from '@/src/components/WeatherSkeleton';
import { Button } from '@/src/components/ui/button';
import { TooltipProvider } from '@/src/components/ui/tooltip';
import { useGeolocation } from '@/src/hooks/use-geolocation';
import { usePreferences } from '@/src/hooks/use-preferences';
import { useWeather } from '@/src/hooks/use-weather';
import { DEFAULT_CITY, type CityLocation } from '@/src/lib/cities';
import { assertNever, type TemperatureState } from '@/src/lib/temperature';

export default function App() {
  const {
    theme,
    unit,
    kelvinEnabled,
    setTheme,
    setUnit,
    setKelvinEnabled,
  } = usePreferences();

  const { selectedCity, state: weatherState, selectCity, retry } =
    useWeather(DEFAULT_CITY);

  const [searchOpen, setSearchOpen] = useState(false);
  const [inspected, setInspected] = useState<InspectedTemperature | null>(null);

  const handleSelectCity = useCallback(
    (city: CityLocation) => {
      selectCity(city);
    },
    [selectCity],
  );

  const { geolocationState, requestLocation, clearError } =
    useGeolocation(handleSelectCity);

  const handleInspectPokemon = useCallback(
    (tempState: TemperatureState, contextLabel: string) => {
      setInspected({ tempState, contextLabel });
    },
    [],
  );

  const renderMainContent = () => {
    switch (weatherState.status) {
      case 'loading':
        return <WeatherSkeleton cityName={weatherState.city.name} />;
      case 'error':
        return (
          <WeatherErrorState
            city={weatherState.city}
            message={weatherState.errorMessage}
            onRetry={retry}
            onOpenSearch={() => setSearchOpen(true)}
          />
        );
      case 'ready':
        return (
          <div className="space-y-6">
            <HeroWeatherSection
              forecast={weatherState.forecast}
              unit={unit}
              onInspectPokemon={handleInspectPokemon}
            />

            <HourlyForecast
              items={weatherState.forecast.hourly}
              unit={unit}
              onInspectPokemon={handleInspectPokemon}
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col">
                <DailyForecast
                  items={weatherState.forecast.daily}
                  unit={unit}
                  onInspectPokemon={handleInspectPokemon}
                />
              </div>
              <div className="lg:col-span-5 flex flex-col">
                <TemperatureDial
                  cityName={weatherState.forecast.location.name}
                  liveTempC={weatherState.forecast.currentTempC}
                  unit={unit}
                  onInspectPokemon={handleInspectPokemon}
                />
              </div>
            </div>
          </div>
        );
      default:
        return assertNever(weatherState);
    }
  };

  return (
    <TooltipProvider delayDuration={250}>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <AppHeader
          unit={unit}
          kelvinEnabled={kelvinEnabled}
          theme={theme}
          isLocating={geolocationState.status === 'locating'}
          onUnitChange={setUnit}
          onKelvinEnabledChange={setKelvinEnabled}
          onThemeChange={setTheme}
          onOpenSearch={() => setSearchOpen(true)}
          onRequestLocation={requestLocation}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 sm:space-y-6 px-4 py-4 sm:px-6 sm:py-6">
          {/* Mobile Search & My Location Bar */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search for a city"
              className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer min-w-0"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Search city...</span>
            </button>
            <Button
              variant="outline"
              onClick={requestLocation}
              disabled={geolocationState.status === 'locating'}
              className="h-11 px-3 shrink-0"
            >
              {geolocationState.status === 'locating' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="text-xs font-medium">My location</span>
            </Button>
          </div>

          {/* Featured quick-pick cities */}
          <CityChips
            activeCityId={selectedCity.id}
            onSelectCity={handleSelectCity}
          />

          {/* Geolocation error banner (only shown if user clicked "My location" and it failed) */}
          {geolocationState.status === 'error' && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-foreground"
            >
              <span className="flex items-center gap-2 min-w-0">
                <AlertCircle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                <span className="truncate sm:whitespace-normal">{geolocationState.message}</span>
              </span>
              <button
                type="button"
                onClick={clearError}
                aria-label="Dismiss location notice"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {renderMainContent()}
        </main>

        <footer className="border-t border-border py-5 mt-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>
              PokéWeather matches displayed temperatures to the National Pokédex (#001–#1025).
            </span>
            <span>Weather by Open-Meteo · Pokédex data by PokéAPI</span>
          </div>
        </footer>

        <CitySearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          onSelectCity={handleSelectCity}
          onRequestLocation={requestLocation}
          isLocating={geolocationState.status === 'locating'}
        />

        <PokemonDetailDialog
          selection={inspected}
          onOpenChange={(open) => {
            if (!open) {
              setInspected(null);
            }
          }}
        />
      </div>
    </TooltipProvider>
  );
}
