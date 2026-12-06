import { Loader2, LocateFixed, Moon, Search, Settings, Sun } from 'lucide-react';
import { PokeballGraphic } from '@/src/components/PokeballGraphic';
import { Button } from '@/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/src/components/ui/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '@/src/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import type { ThemeMode } from '@/src/hooks/use-preferences';
import type { TemperatureUnit } from '@/src/lib/temperature';

interface AppHeaderProps {
  readonly unit: TemperatureUnit;
  readonly kelvinEnabled: boolean;
  readonly theme: ThemeMode;
  readonly isLocating: boolean;
  readonly onUnitChange: (unit: TemperatureUnit) => void;
  readonly onKelvinEnabledChange: (enabled: boolean) => void;
  readonly onThemeChange: (theme: ThemeMode) => void;
  readonly onOpenSearch: () => void;
  readonly onRequestLocation: () => void;
}

export function AppHeader({
  unit,
  kelvinEnabled,
  theme,
  isLocating,
  onUnitChange,
  onKelvinEnabledChange,
  onThemeChange,
  onOpenSearch,
  onRequestLocation,
}: AppHeaderProps) {
  const handleUnitValueChange = (value: string) => {
    if (value === 'F' || value === 'C' || value === 'K') {
      onUnitChange(value);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <PokeballGraphic variant="mark" className="h-5 w-5 text-primary" />
          <span className="text-base font-semibold tracking-tight text-foreground whitespace-nowrap">
            PokéWeather
          </span>
        </div>

        {/* Desktop Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search for a city"
          className="hidden sm:flex h-9 flex-1 max-w-sm items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer min-w-0"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Search city...</span>
          </span>
          <kbd className="inline-flex items-center rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground shrink-0">
            ⌘K
          </kbd>
        </button>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={onRequestLocation}
                disabled={isLocating}
                aria-label="My location"
                className="hidden sm:inline-flex h-9 px-2.5 md:px-3"
              >
                {isLocating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden md:inline text-xs font-medium">My location</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Use your current location</TooltipContent>
          </Tooltip>

          <ToggleGroup
            type="single"
            value={unit}
            onValueChange={handleUnitValueChange}
            aria-label="Temperature unit"
          >
            <ToggleGroupItem value="F" aria-label="Fahrenheit">
              °F
            </ToggleGroupItem>
            <ToggleGroupItem value="C" aria-label="Celsius">
              °C
            </ToggleGroupItem>
            {kelvinEnabled && (
              <ToggleGroupItem value="K" aria-label="Kelvin">
                K
              </ToggleGroupItem>
            )}
          </ToggleGroup>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open settings"
                className="h-9 w-9"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>Appearance</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={theme}
                onValueChange={(value) => {
                  if (value === 'dark' || value === 'light') {
                    onThemeChange(value);
                  }
                }}
              >
                <DropdownMenuRadioItem value="dark">
                  <span className="flex items-center gap-2">
                    <Moon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    Dark
                  </span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="light">
                  <span className="flex items-center gap-2">
                    <Sun className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    Light
                  </span>
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>

              <DropdownMenuSeparator />

              <DropdownMenuLabel>Units</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={kelvinEnabled}
                onCheckedChange={(checked) => onKelvinEnabledChange(checked === true)}
              >
                <div className="flex flex-col">
                  <span>Enable Kelvin (K)</span>
                  <span className="text-xs text-muted-foreground">
                    Adds K to the unit toggle
                  </span>
                </div>
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
