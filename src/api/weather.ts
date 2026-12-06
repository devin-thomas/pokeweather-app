import { z } from 'zod';
import type { CityLocation } from '@/src/lib/cities';

const geocodingResultSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional().default(''),
  admin1: z.string().optional().default(''),
  timezone: z.string().optional(),
});

const geocodingResponseSchema = z.object({
  results: z.array(geocodingResultSchema).optional().default([]),
});

const forecastResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string(),
  utc_offset_seconds: z.number(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    apparent_temperature: z.number(),
    relative_humidity_2m: z.number(),
    wind_speed_10m: z.number(),
    weather_code: z.number(),
    is_day: z.number(),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    temperature_2m: z.array(z.number()),
    precipitation_probability: z.array(z.number().nullable()),
    weather_code: z.array(z.number()),
    is_day: z.array(z.number()),
  }),
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
  }),
});

const reverseGeocodeSchema = z.object({
  city: z.string().optional().default(''),
  locality: z.string().optional().default(''),
  principalSubdivision: z.string().optional().default(''),
  countryName: z.string().optional().default(''),
});

export interface HourlyForecastItem {
  readonly timeIso: string;
  readonly hourLabel: string;
  readonly isNow: boolean;
  readonly tempC: number;
  readonly precipitationProbability: number;
  readonly weatherCode: number;
  readonly isDay: boolean;
}

export interface DailyForecastItem {
  readonly dateIso: string;
  readonly dayLabel: string;
  readonly isToday: boolean;
  readonly highC: number;
  readonly lowC: number;
  readonly precipitationProbability: number;
  readonly weatherCode: number;
  readonly sunriseIso: string;
  readonly sunsetIso: string;
}

export interface WeatherForecast {
  readonly location: CityLocation;
  readonly timezone: string;
  readonly observedTimeIso: string;
  readonly currentTempC: number;
  readonly feelsLikeC: number;
  readonly humidityPercent: number;
  readonly windSpeedKmh: number;
  readonly weatherCode: number;
  readonly isDay: boolean;
  readonly todayHighC: number;
  readonly todayLowC: number;
  readonly sunriseLabel: string;
  readonly sunsetLabel: string;
  readonly hourly: readonly HourlyForecastItem[];
  readonly daily: readonly DailyForecastItem[];
}

export class WeatherApiError extends Error {
  readonly code: 'network' | 'validation' | 'not-found';

  constructor(code: 'network' | 'validation' | 'not-found', message: string) {
    super(message);
    this.name = 'WeatherApiError';
    this.code = code;
  }
}

function formatHourLabel(isoString: string): string {
  const timePart = isoString.split('T')[1];
  if (!timePart) {
    return isoString;
  }
  const hourString = timePart.split(':')[0];
  const hour = Number(hourString);
  if (Number.isNaN(hour)) {
    return timePart;
  }
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

function formatClockTime(isoString: string): string {
  const timePart = isoString.split('T')[1];
  if (!timePart) {
    return '--';
  }
  const [hourStr, minStr] = timePart.split(':');
  const hour = Number(hourStr);
  if (Number.isNaN(hour) || !minStr) {
    return timePart;
  }
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelveHour}:${minStr} ${suffix}`;
}

function formatWeekdayLabel(dateIso: string, index: number): string {
  if (index === 0) {
    return 'Today';
  }
  const parts = dateIso.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (year === undefined || month === undefined || day === undefined) {
    return dateIso;
  }
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(utcDate);
}

export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<readonly CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  let response: Response;
  try {
    response = await fetch(url.toString(), { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new WeatherApiError('network', 'Could not reach the city search service. Check your connection and try again.');
  }

  if (!response.ok) {
    throw new WeatherApiError('network', `City search returned status ${response.status}.`);
  }

  const json: unknown = await response.json();
  const parsed = geocodingResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new WeatherApiError('validation', 'Received an unexpected city search response.');
  }

  return parsed.data.results.map((item) => ({
    id: `geo-${item.id}`,
    name: item.name,
    region: item.admin1,
    country: item.country,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }));
}

export async function fetchWeatherForLocation(
  location: CityLocation,
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(location.latitude));
  url.searchParams.set('longitude', String(location.longitude));
  url.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
  );
  url.searchParams.set(
    'hourly',
    'temperature_2m,precipitation_probability,weather_code,is_day',
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
  );
  url.searchParams.set('temperature_unit', 'celsius');
  url.searchParams.set('wind_speed_unit', 'kmh');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');

  let response: Response;
  try {
    response = await fetch(url.toString(), { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new WeatherApiError(
      'network',
      'Unable to load weather data. Please verify your internet connection and retry.',
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      'network',
      `Weather service responded with status ${response.status}.`,
    );
  }

  const json: unknown = await response.json();
  const parsed = forecastResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new WeatherApiError(
      'validation',
      'Weather forecast payload failed validation.',
    );
  }

  const data = parsed.data;
  const currentHourPrefix = data.current.time.slice(0, 13);

  let startHourIndex = data.hourly.time.findIndex((t) => t.slice(0, 13) >= currentHourPrefix);
  if (startHourIndex < 0) {
    startHourIndex = 0;
  }

  const hourly: HourlyForecastItem[] = [];
  const maxHours = Math.min(startHourIndex + 24, data.hourly.time.length);
  for (let i = startHourIndex; i < maxHours; i += 1) {
    const timeIso = data.hourly.time[i];
    const tempC = data.hourly.temperature_2m[i];
    const weatherCode = data.hourly.weather_code[i];
    const isDayRaw = data.hourly.is_day[i];
    const precipRaw = data.hourly.precipitation_probability[i];
    if (
      timeIso === undefined ||
      tempC === undefined ||
      weatherCode === undefined ||
      isDayRaw === undefined
    ) {
      continue;
    }
    const isNow = i === startHourIndex;
    hourly.push({
      timeIso,
      hourLabel: isNow ? 'Now' : formatHourLabel(timeIso),
      isNow,
      tempC,
      precipitationProbability: precipRaw ?? 0,
      weatherCode,
      isDay: isDayRaw === 1,
    });
  }

  const daily: DailyForecastItem[] = [];
  for (let i = 0; i < data.daily.time.length; i += 1) {
    const dateIso = data.daily.time[i];
    const highC = data.daily.temperature_2m_max[i];
    const lowC = data.daily.temperature_2m_min[i];
    const weatherCode = data.daily.weather_code[i];
    const precipRaw = data.daily.precipitation_probability_max[i];
    const sunriseIso = data.daily.sunrise[i] ?? '';
    const sunsetIso = data.daily.sunset[i] ?? '';
    if (
      dateIso === undefined ||
      highC === undefined ||
      lowC === undefined ||
      weatherCode === undefined
    ) {
      continue;
    }
    daily.push({
      dateIso,
      dayLabel: formatWeekdayLabel(dateIso, i),
      isToday: i === 0,
      highC,
      lowC,
      precipitationProbability: precipRaw ?? 0,
      weatherCode,
      sunriseIso,
      sunsetIso,
    });
  }

  const today = daily[0];
  if (!today) {
    throw new WeatherApiError('validation', 'Daily forecast data was empty.');
  }

  return {
    location: {
      ...location,
      timezone: data.timezone,
    },
    timezone: data.timezone,
    observedTimeIso: data.current.time,
    currentTempC: data.current.temperature_2m,
    feelsLikeC: data.current.apparent_temperature,
    humidityPercent: Math.round(data.current.relative_humidity_2m),
    windSpeedKmh: Math.round(data.current.wind_speed_10m),
    weatherCode: data.current.weather_code,
    isDay: data.current.is_day === 1,
    todayHighC: today.highC,
    todayLowC: today.lowC,
    sunriseLabel: formatClockTime(today.sunriseIso),
    sunsetLabel: formatClockTime(today.sunsetIso),
    hourly,
    daily,
  };
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<CityLocation> {
  const fallback: CityLocation = {
    id: `coords-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Current Location',
    region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    country: '',
    latitude,
    longitude,
    isCurrentLocation: true,
  };

  try {
    const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    url.searchParams.set('latitude', String(latitude));
    url.searchParams.set('longitude', String(longitude));
    url.searchParams.set('localityLanguage', 'en');

    const response = await fetch(url.toString(), { signal });
    if (!response.ok) {
      return fallback;
    }
    const json: unknown = await response.json();
    const parsed = reverseGeocodeSchema.safeParse(json);
    if (!parsed.success) {
      return fallback;
    }
    const cityName = parsed.data.city || parsed.data.locality;
    if (!cityName) {
      return fallback;
    }
    return {
      id: `coords-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name: cityName,
      region: parsed.data.principalSubdivision,
      country: parsed.data.countryName,
      latitude,
      longitude,
      isCurrentLocation: true,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return fallback;
  }
}
