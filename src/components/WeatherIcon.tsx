import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { assertNever } from '@/src/lib/temperature';
import { getWeatherCondition } from '@/src/lib/weather-codes';
import { cn } from '@/src/lib/utils';

interface WeatherIconProps {
  readonly code: number;
  readonly isDay?: boolean;
  readonly className?: string;
}

export function WeatherIcon({ code, isDay = true, className }: WeatherIconProps) {
  const { icon } = getWeatherCondition(code, isDay);
  const baseClass = cn('shrink-0', className);

  switch (icon) {
    case 'clear-day':
      return <Sun className={cn(baseClass, 'text-amber-500 dark:text-amber-400')} aria-hidden="true" />;
    case 'clear-night':
      return <Moon className={cn(baseClass, 'text-sky-600 dark:text-sky-300')} aria-hidden="true" />;
    case 'partly-cloudy-day':
      return <CloudSun className={cn(baseClass, 'text-amber-500 dark:text-amber-300')} aria-hidden="true" />;
    case 'partly-cloudy-night':
      return <CloudMoon className={cn(baseClass, 'text-slate-500 dark:text-slate-300')} aria-hidden="true" />;
    case 'cloudy':
      return <Cloud className={cn(baseClass, 'text-slate-500 dark:text-slate-400')} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={cn(baseClass, 'text-slate-500 dark:text-slate-400')} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={cn(baseClass, 'text-sky-500 dark:text-sky-400')} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={cn(baseClass, 'text-blue-600 dark:text-sky-400')} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={cn(baseClass, 'text-cyan-600 dark:text-cyan-300')} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning className={cn(baseClass, 'text-amber-600 dark:text-amber-400')} aria-hidden="true" />;
    default:
      return assertNever(icon);
  }
}
