export const MAX_POKEDEX_NUMBER = 1025 as const;

export type TemperatureUnit = 'F' | 'C' | 'K';

export type TemperatureState =
  | {
      readonly kind: 'negative';
      readonly displayValue: number;
      readonly unit: TemperatureUnit;
      readonly rawDexNumber: number;
      readonly dexNumber: number;
      readonly isClamped: boolean;
      readonly inverted: true;
    }
  | {
      readonly kind: 'zero';
      readonly displayValue: 0;
      readonly unit: TemperatureUnit;
      readonly inverted: false;
    }
  | {
      readonly kind: 'positive';
      readonly displayValue: number;
      readonly unit: TemperatureUnit;
      readonly rawDexNumber: number;
      readonly dexNumber: number;
      readonly isClamped: boolean;
      readonly inverted: false;
    };

export function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${String(value)}`);
}

export function celsiusToUnit(celsius: number, unit: TemperatureUnit): number {
  switch (unit) {
    case 'C':
      return celsius;
    case 'F':
      return (celsius * 9) / 5 + 32;
    case 'K':
      return celsius + 273.15;
    default:
      return assertNever(unit);
  }
}

export function unitToCelsius(value: number, unit: TemperatureUnit): number {
  switch (unit) {
    case 'C':
      return value;
    case 'F':
      return ((value - 32) * 5) / 9;
    case 'K':
      return value - 273.15;
    default:
      return assertNever(unit);
  }
}

export function normalizeRoundedInt(value: number): number {
  const rounded = Math.round(value);
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function resolveTemperatureFromDisplay(
  rawDisplayValue: number,
  unit: TemperatureUnit,
): TemperatureState {
  const displayValue = normalizeRoundedInt(rawDisplayValue);

  if (displayValue === 0) {
    return {
      kind: 'zero',
      displayValue: 0,
      unit,
      inverted: false,
    };
  }

  if (displayValue < 0) {
    const rawDexNumber = Math.abs(displayValue);
    const isClamped = rawDexNumber > MAX_POKEDEX_NUMBER;
    return {
      kind: 'negative',
      displayValue,
      unit,
      rawDexNumber,
      dexNumber: isClamped ? MAX_POKEDEX_NUMBER : rawDexNumber,
      isClamped,
      inverted: true,
    };
  }

  const rawDexNumber = displayValue;
  const isClamped = rawDexNumber > MAX_POKEDEX_NUMBER;
  return {
    kind: 'positive',
    displayValue,
    unit,
    rawDexNumber,
    dexNumber: isClamped ? MAX_POKEDEX_NUMBER : rawDexNumber,
    isClamped,
    inverted: false,
  };
}

export function resolveTemperatureFromCelsius(
  celsius: number,
  unit: TemperatureUnit,
): TemperatureState {
  return resolveTemperatureFromDisplay(celsiusToUnit(celsius, unit), unit);
}

export function getUnitSymbol(unit: TemperatureUnit): string {
  switch (unit) {
    case 'F':
      return '°F';
    case 'C':
      return '°C';
    case 'K':
      return 'K';
    default:
      return assertNever(unit);
  }
}

export function getUnitName(unit: TemperatureUnit): string {
  switch (unit) {
    case 'F':
      return 'Fahrenheit';
    case 'C':
      return 'Celsius';
    case 'K':
      return 'Kelvin';
    default:
      return assertNever(unit);
  }
}

export function formatSignedNumber(value: number): string {
  const normalized = normalizeRoundedInt(value);
  if (normalized < 0) {
    return `−${Math.abs(normalized)}`;
  }
  return `${normalized}`;
}

export function formatShortTemperature(value: number, unit: TemperatureUnit): string {
  const signed = formatSignedNumber(value);
  switch (unit) {
    case 'F':
    case 'C':
      return `${signed}°`;
    case 'K':
      return `${signed} K`;
    default:
      return assertNever(unit);
  }
}

export function formatFullTemperature(value: number, unit: TemperatureUnit): string {
  const signed = formatSignedNumber(value);
  switch (unit) {
    case 'F':
      return `${signed}°F`;
    case 'C':
      return `${signed}°C`;
    case 'K':
      return `${signed} K`;
    default:
      return assertNever(unit);
  }
}

export function formatDexNumber(dexNumber: number): string {
  return `#${String(dexNumber).padStart(dexNumber >= 1000 ? 4 : 3, '0')}`;
}

export function formatTemperaturePairLabel(
  state: TemperatureState,
  pokemonName: string | null,
): string {
  const tempText = formatShortTemperature(state.displayValue, state.unit);
  switch (state.kind) {
    case 'zero':
      return `${tempText} · Poké Ball`;
    case 'negative': {
      const name = pokemonName ?? `#${state.dexNumber}`;
      return `${tempText} · ${name} (inverted)`;
    }
    case 'positive': {
      const name = pokemonName ?? `#${state.dexNumber}`;
      return `${tempText} · ${name}`;
    }
    default:
      return assertNever(state);
  }
}

export function getDialBounds(unit: TemperatureUnit): {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly presets: readonly number[];
} {
  switch (unit) {
    case 'F':
      return {
        min: -60,
        max: 1100,
        step: 1,
        presets: [-5, 0, 25, 75, 150, 1025, 1050],
      };
    case 'C':
      return {
        min: -60,
        max: 1100,
        step: 1,
        presets: [-15, 0, 6, 24, 100, 1025, 1050],
      };
    case 'K':
      return {
        min: 0,
        max: 1150,
        step: 1,
        presets: [0, 151, 250, 296, 310, 1025, 1080],
      };
    default:
      return assertNever(unit);
  }
}
