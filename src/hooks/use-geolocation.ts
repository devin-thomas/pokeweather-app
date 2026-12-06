import { useCallback, useState } from 'react';
import { reverseGeocodeLocation } from '@/src/api/weather';
import type { CityLocation } from '@/src/lib/cities';

export type GeolocationState =
  | { readonly status: 'idle' }
  | { readonly status: 'locating' }
  | { readonly status: 'error'; readonly message: string };

export function useGeolocation(onLocated: (city: CityLocation) => void) {
  const [state, setState] = useState<GeolocationState>({ status: 'idle' });

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setState({
        status: 'error',
        message: 'Location services are not available in this browser.',
      });
      return;
    }

    setState({ status: 'locating' });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        void reverseGeocodeLocation(latitude, longitude)
          .then((city) => {
            setState({ status: 'idle' });
            onLocated(city);
          })
          .catch(() => {
            setState({ status: 'idle' });
            onLocated({
              id: `coords-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
              name: 'Current Location',
              region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
              country: '',
              latitude,
              longitude,
              isCurrentLocation: true,
            });
          });
      },
      (geoError) => {
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setState({
              status: 'error',
              message: 'Location permission was declined. Search any city or pick one below.',
            });
            break;
          case geoError.POSITION_UNAVAILABLE:
            setState({
              status: 'error',
              message: 'Your current position could not be determined.',
            });
            break;
          case geoError.TIMEOUT:
            setState({
              status: 'error',
              message: 'Location lookup timed out. Please try again or search a city.',
            });
            break;
          default:
            setState({
              status: 'error',
              message: 'Unable to determine your location.',
            });
            break;
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  }, [onLocated]);

  const clearError = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return {
    geolocationState: state,
    requestLocation,
    clearError,
  };
}
