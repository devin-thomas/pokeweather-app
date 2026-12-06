import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, LocateFixed, MapPin, RotateCcw } from 'lucide-react';
import { searchCities, WeatherApiError } from '@/src/api/weather';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/src/components/ui/command';
import { Button } from '@/src/components/ui/button';
import { FEATURED_CITIES, formatCitySubtitle, type CityLocation } from '@/src/lib/cities';

interface CitySearchDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSelectCity: (city: CityLocation) => void;
  readonly onRequestLocation: () => void;
  readonly isLocating: boolean;
}

type SearchStatus =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'results'; readonly items: readonly CityLocation[] }
  | { readonly kind: 'error'; readonly message: string };

export function CitySearchDialog({
  open,
  onOpenChange,
  onSelectCity,
  onRequestLocation,
  isLocating,
}: CitySearchDialogProps) {
  const [query, setQuery] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [status, setStatus] = useState<SearchStatus>({ kind: 'idle' });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setStatus({ kind: 'idle' });
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setStatus({ kind: 'idle' });
      return;
    }

    const controller = new AbortController();
    setStatus({ kind: 'loading' });

    const timer = window.setTimeout(() => {
      void searchCities(trimmed, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) {
            setStatus({ kind: 'results', items });
          }
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') {
            return;
          }
          const message =
            error instanceof WeatherApiError
              ? error.message
              : 'Unable to search cities right now. Check your connection and try again.';
          setStatus({ kind: 'error', message });
        });
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, retryCount]);

  const handleSelect = (city: CityLocation) => {
    onSelectCity(city);
    onOpenChange(false);
  };

  const handleUseLocation = () => {
    onOpenChange(false);
    onRequestLocation();
  };

  const trimmedQuery = query.trim();

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search cities"
      description="Type a city name to view its weather and matching Pokémon."
      shouldFilter={false}
    >
      <CommandInput
        placeholder="Search any city worldwide..."
        value={query}
        onValueChange={setQuery}
        aria-label="City name"
      />
      <CommandList>
        {status.kind === 'loading' && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Searching for "{trimmedQuery}"...</span>
          </div>
        )}

        {status.kind === 'error' && (
          <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
            <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Search unavailable</p>
              <p className="text-xs text-muted-foreground max-w-xs">{status.message}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRetryCount((c) => c + 1)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </Button>
          </div>
        )}

        {status.kind === 'results' && status.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No cities found for "{trimmedQuery}"
            </p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Check the spelling, include a country name, or pick one of the featured cities below.
            </p>
          </div>
        )}

        {status.kind === 'results' && status.items.length > 0 && (
          <CommandGroup heading="Search results">
            {status.items.map((city) => {
              const subtitle = formatCitySubtitle(city);
              return (
                <CommandItem
                  key={city.id}
                  value={`${city.name}-${city.id}`}
                  onSelect={() => handleSelect(city)}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="truncate font-medium text-foreground">{city.name}</span>
                    {subtitle && (
                      <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums shrink-0">
                    {city.latitude.toFixed(1)}°, {city.longitude.toFixed(1)}°
                  </span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {status.kind === 'idle' && (
          <>
            <CommandGroup heading="Current position">
              <CommandItem
                value="my-current-location"
                onSelect={handleUseLocation}
                disabled={isLocating}
              >
                <span className="flex items-center gap-2.5">
                  <LocateFixed className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="font-medium text-foreground">Use my current location</span>
                </span>
                <span className="text-xs text-muted-foreground">Asks permission</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Featured cities">
              {FEATURED_CITIES.map((city) => {
                const subtitle = formatCitySubtitle(city);
                return (
                  <CommandItem
                    key={city.id}
                    value={city.id}
                    onSelect={() => handleSelect(city)}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="font-medium text-foreground">{city.name}</span>
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}

        {status.kind !== 'idle' && <CommandEmpty className="hidden" />}
      </CommandList>
    </CommandDialog>
  );
}
