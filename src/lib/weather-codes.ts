export type WeatherIconKind =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherConditionInfo {
  readonly label: string;
  readonly icon: WeatherIconKind;
}

export function getWeatherCondition(code: number, isDay = true): WeatherConditionInfo {
  switch (code) {
    case 0:
      return {
        label: 'Clear sky',
        icon: isDay ? 'clear-day' : 'clear-night',
      };
    case 1:
      return {
        label: 'Mostly clear',
        icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      };
    case 2:
      return {
        label: 'Partly cloudy',
        icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      };
    case 3:
      return {
        label: 'Overcast',
        icon: 'cloudy',
      };
    case 45:
    case 48:
      return {
        label: 'Fog',
        icon: 'fog',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        icon: 'drizzle',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing drizzle',
        icon: 'drizzle',
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rain',
        icon: 'rain',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing rain',
        icon: 'rain',
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: 'Snow',
        icon: 'snow',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain showers',
        icon: 'rain',
      };
    case 85:
    case 86:
      return {
        label: 'Snow showers',
        icon: 'snow',
      };
    case 95:
      return {
        label: 'Thunderstorm',
        icon: 'thunderstorm',
      };
    case 96:
    case 99:
      return {
        label: 'Thunderstorm with hail',
        icon: 'thunderstorm',
      };
    default:
      return {
        label: 'Cloudy',
        icon: 'cloudy',
      };
  }
}
