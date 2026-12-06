import { FEATURED_CITIES, type CityLocation } from '@/src/lib/cities';
import { cn } from '@/src/lib/utils';

interface CityChipsProps {
  readonly activeCityId: string;
  readonly onSelectCity: (city: CityLocation) => void;
}

export function CityChips({ activeCityId, onSelectCity }: CityChipsProps) {
  return (
    <nav aria-label="Featured cities" className="w-full">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin sm:flex-wrap sm:overflow-visible sm:pb-0">
        {FEATURED_CITIES.map((city) => {
          const isActive = city.id === activeCityId;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city)}
              aria-pressed={isActive}
              className={cn(
                'inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                isActive
                  ? 'border-primary/40 bg-primary/12 text-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
