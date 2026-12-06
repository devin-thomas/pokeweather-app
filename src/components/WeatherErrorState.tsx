import { AlertCircle, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { CityLocation } from '@/src/lib/cities';

interface WeatherErrorStateProps {
  readonly city: CityLocation;
  readonly message: string;
  readonly onRetry: () => void;
  readonly onOpenSearch: () => void;
}

export function WeatherErrorState({
  city,
  message,
  onRetry,
  onOpenSearch,
}: WeatherErrorStateProps) {
  return (
    <section
      role="alert"
      className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-16 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <h2 className="text-lg font-semibold text-foreground">
          Unable to load weather for {city.name}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <Button onClick={onRetry}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
        <Button variant="outline" onClick={onOpenSearch}>
          <Search className="h-4 w-4" aria-hidden="true" />
          Search another city
        </Button>
      </div>
    </section>
  );
}
