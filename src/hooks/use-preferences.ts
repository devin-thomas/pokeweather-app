import { useCallback, useEffect, useState } from 'react';
import type { TemperatureUnit } from '@/src/lib/temperature';

export type ThemeMode = 'dark' | 'light';

interface StoredPreferences {
  readonly theme: ThemeMode;
  readonly unit: TemperatureUnit;
  readonly kelvinEnabled: boolean;
}

const STORAGE_KEY = 'pokeweather.preferences.v1';

function readInitialPreferences(): StoredPreferences {
  if (typeof window === 'undefined') {
    return { theme: 'dark', unit: 'F', kelvinEnabled: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { theme: 'dark', unit: 'F', kelvinEnabled: false };
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { theme: 'dark', unit: 'F', kelvinEnabled: false };
    }
    const record = parsed as Record<string, unknown>;
    const theme: ThemeMode = record['theme'] === 'light' ? 'light' : 'dark';
    const kelvinEnabled = record['kelvinEnabled'] === true;
    const rawUnit = record['unit'];
    let unit: TemperatureUnit = 'F';
    if (rawUnit === 'C' || rawUnit === 'F') {
      unit = rawUnit;
    } else if (rawUnit === 'K' && kelvinEnabled) {
      unit = 'K';
    }
    return { theme, unit, kelvinEnabled };
  } catch {
    return { theme: 'dark', unit: 'F', kelvinEnabled: false };
  }
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<StoredPreferences>(readInitialPreferences);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [prefs]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  }, []);

  const setUnit = useCallback((unit: TemperatureUnit) => {
    setPrefs((prev) => {
      if (unit === 'K' && !prev.kelvinEnabled) {
        return prev;
      }
      return { ...prev, unit };
    });
  }, []);

  const setKelvinEnabled = useCallback((enabled: boolean) => {
    setPrefs((prev) => ({
      ...prev,
      kelvinEnabled: enabled,
      unit: !enabled && prev.unit === 'K' ? 'F' : prev.unit,
    }));
  }, []);

  return {
    theme: prefs.theme,
    unit: prefs.unit,
    kelvinEnabled: prefs.kelvinEnabled,
    setTheme,
    setUnit,
    setKelvinEnabled,
  };
}
