import { useCallback, useEffect, useState } from 'react';
import {
  fetchWeatherForLocation,
  WeatherApiError,
  type WeatherForecast,
} from '@/src/api/weather';
import type { CityLocation } from '@/src/lib/cities';

export type WeatherLoadState =
  | {
      readonly status: 'loading';
      readonly city: CityLocation;
    }
  | {
      readonly status: 'ready';
      readonly city: CityLocation;
      readonly forecast: WeatherForecast;
    }
  | {
      readonly status: 'error';
      readonly city: CityLocation;
      readonly errorKind: 'network' | 'validation' | 'not-found';
      readonly errorMessage: string;
    };

export function useWeather(initialCity: CityLocation) {
  const [selectedCity, setSelectedCity] = useState<CityLocation>(initialCity);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [state, setState] = useState<WeatherLoadState>({
    status: 'loading',
    city: initialCity,
  });

  useEffect(() => {
    const controller = new AbortController();
    // Immediately clear previous city data and show skeletons for the newly requested city.
    setState({ status: 'loading', city: selectedCity });

    fetchWeatherForLocation(selectedCity, controller.signal)
      .then((forecast) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'ready',
            city: forecast.location,
            forecast,
          });
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        if (error instanceof WeatherApiError) {
          setState({
            status: 'error',
            city: selectedCity,
            errorKind: error.code,
            errorMessage: error.message,
          });
          return;
        }
        setState({
          status: 'error',
          city: selectedCity,
          errorKind: 'network',
          errorMessage: 'An unexpected error occurred while loading weather data.',
        });
      });

    return () => {
      controller.abort();
    };
  }, [selectedCity, reloadNonce]);

  const selectCity = useCallback((city: CityLocation) => {
    setSelectedCity(city);
  }, []);

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    selectedCity,
    state,
    selectCity,
    retry,
  };
}
