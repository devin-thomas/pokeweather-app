export interface CityLocation {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly country: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly timezone?: string;
  readonly isCurrentLocation?: boolean;
}

export const FEATURED_CITIES: readonly CityLocation[] = [
  {
    id: 'featured-new-york',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: 'featured-austin',
    name: 'Austin',
    region: 'Texas',
    country: 'United States',
    latitude: 30.2672,
    longitude: -97.7431,
    timezone: 'America/Chicago',
  },
  {
    id: 'featured-seattle',
    name: 'Seattle',
    region: 'Washington',
    country: 'United States',
    latitude: 47.6062,
    longitude: -122.3321,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 'featured-cupertino',
    name: 'Cupertino',
    region: 'California',
    country: 'United States',
    latitude: 37.323,
    longitude: -122.0322,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 'featured-tokyo',
    name: 'Tokyo',
    region: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 'featured-paris',
    name: 'Paris',
    region: 'Île-de-France',
    country: 'France',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
  },
  {
    id: 'featured-london',
    name: 'London',
    region: 'England',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
  {
    id: 'featured-rome',
    name: 'Rome',
    region: 'Lazio',
    country: 'Italy',
    latitude: 41.9028,
    longitude: 12.4964,
    timezone: 'Europe/Rome',
  },
  {
    id: 'featured-beijing',
    name: 'Beijing',
    region: 'Beijing',
    country: 'China',
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
  },
  {
    id: 'featured-hong-kong',
    name: 'Hong Kong',
    region: 'Hong Kong',
    country: 'China',
    latitude: 22.3193,
    longitude: 114.1694,
    timezone: 'Asia/Hong_Kong',
  },
];

export const DEFAULT_CITY: CityLocation = {
  id: 'featured-new-york',
  name: 'New York',
  region: 'New York',
  country: 'United States',
  latitude: 40.7128,
  longitude: -74.006,
  timezone: 'America/New_York',
};

export function formatCitySubtitle(city: CityLocation): string {
  const parts: string[] = [];
  if (city.region && city.region.toLowerCase() !== city.name.toLowerCase()) {
    parts.push(city.region);
  }
  if (city.country && city.country.toLowerCase() !== city.region.toLowerCase()) {
    parts.push(city.country);
  }
  return parts.join(', ');
}
