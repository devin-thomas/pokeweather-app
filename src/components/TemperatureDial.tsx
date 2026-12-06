import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Gauge,
  Info,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { PokemonArtwork } from '@/src/components/PokemonArtwork';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Slider } from '@/src/components/ui/slider';
import { usePokemonSummary } from '@/src/hooks/use-pokemon';
import {
  formatDexNumber,
  formatFullTemperature,
  formatShortTemperature,
  formatTemperaturePairLabel,
  getDialBounds,
  MAX_POKEDEX_NUMBER,
  resolveTemperatureFromCelsius,
  resolveTemperatureFromDisplay,
  type TemperatureState,
  type TemperatureUnit,
} from '@/src/lib/temperature';
import { cn } from '@/src/lib/utils';

interface TemperatureDialProps {
  readonly cityName: string;
  readonly liveTempC: number;
  readonly unit: TemperatureUnit;
  readonly onInspectPokemon: (tempState: TemperatureState, contextLabel: string) => void;
}

const DIAL_START_ANGLE = -135;
const DIAL_END_ANGLE = 135;
const DIAL_SWEEP = DIAL_END_ANGLE - DIAL_START_ANGLE;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function TemperatureDial({
  cityName,
  liveTempC,
  unit,
  onInspectPokemon,
}: TemperatureDialProps) {
  const liveResolved = resolveTemperatureFromCelsius(liveTempC, unit);
  const bounds = getDialBounds(unit);

  const [dialValue, setDialValue] = useState<number>(liveResolved.displayValue);
  const [isDragging, setIsDragging] = useState(false);
  const dialSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setDialValue(liveResolved.displayValue);
  }, [liveResolved.displayValue, unit, cityName]);

  const clampValue = (val: number) =>
    Math.max(bounds.min, Math.min(bounds.max, Math.round(val)));

  const dialTempState = resolveTemperatureFromDisplay(dialValue, unit);
  const pokemonState = usePokemonSummary(dialTempState);

  const pokemonName =
    pokemonState.status === 'ready' ? pokemonState.pokemon.name : null;
  const artworkUrl =
    pokemonState.status === 'ready' ? pokemonState.pokemon.artworkUrl : undefined;

  const isSyncedWithLive = dialValue === liveResolved.displayValue;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = dialSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (angle > 180) angle -= 360;
    const clampedAngle = Math.max(DIAL_START_ANGLE, Math.min(DIAL_END_ANGLE, angle));
    const ratio = (clampedAngle - DIAL_START_ANGLE) / DIAL_SWEEP;
    setDialValue(clampValue(bounds.min + ratio * (bounds.max - bounds.min)));
  };

  const progress = Math.max(
    0,
    Math.min(1, (dialValue - bounds.min) / (bounds.max - bounds.min)),
  );
  const currentAngle = DIAL_START_ANGLE + progress * DIAL_SWEEP;
  const knobPos = polarToCartesian(120, 120, 92, currentAngle);
  const trackPath = describeArc(120, 120, 92, DIAL_START_ANGLE, DIAL_END_ANGLE);
  const activePath =
    progress > 0.004
      ? describeArc(120, 120, 92, DIAL_START_ANGLE, currentAngle)
      : '';

  const pairLabel = formatTemperaturePairLabel(dialTempState, pokemonName);
  const isClamped =
    dialTempState.kind !== 'zero' && dialTempState.isClamped;

  return (
    <section
      aria-labelledby="dial-heading"
      className="h-full rounded-xl border border-border bg-card flex flex-col justify-between"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2
          id="dial-heading"
          className="inline-flex items-center gap-2 text-sm font-semibold text-foreground"
        >
          <Gauge className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Temperature dial
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDialValue(liveResolved.displayValue)}
          disabled={isSyncedWithLive}
          className="h-7 px-2 text-xs"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Sync to {cityName}
        </Button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-between gap-4 p-5">
        {/* Rotary arc dial with centered artwork */}
        <div className="relative flex items-center justify-center w-60 h-56 select-none">
          <svg
            ref={dialSvgRef}
            viewBox="0 0 240 220"
            className={cn(
              'h-full w-full touch-none',
              isDragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
            role="slider"
            tabIndex={0}
            aria-label={`Interactive temperature dial in ${unit}`}
            aria-valuemin={bounds.min}
            aria-valuemax={bounds.max}
            aria-valuenow={dialValue}
            aria-valuetext={pairLabel}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsDragging(true);
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDragging) return;
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              setIsDragging(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                setDialValue((v) => clampValue(v + (e.shiftKey ? 10 : 1)));
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                setDialValue((v) => clampValue(v - (e.shiftKey ? 10 : 1)));
              } else if (e.key === 'Home') {
                e.preventDefault();
                setDialValue(bounds.min);
              } else if (e.key === 'End') {
                e.preventDefault();
                setDialValue(bounds.max);
              }
            }}
          >
            {/* Background arc */}
            <path
              d={trackPath}
              fill="none"
              stroke="var(--border)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Active progress arc */}
            {activePath && (
              <path
                d={activePath}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="8"
                strokeLinecap="round"
              />
            )}
            {/* Handle thumb */}
            <circle
              cx={knobPos.x}
              cy={knobPos.y}
              r="10"
              fill="var(--card)"
              stroke="var(--primary)"
              strokeWidth="3"
            />
          </svg>

          {/* Center readout + artwork */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-3">
            <PokemonArtwork
              tempState={dialTempState}
              pokemonName={pokemonName ?? undefined}
              artworkUrl={artworkUrl}
              size="card"
              className="h-24 w-24"
            />
            <span className="mt-1 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {formatFullTemperature(dialTempState.displayValue, unit)}
            </span>
          </div>
        </div>

        {/* Pair label & metadata */}
        <div className="w-full text-center space-y-1">
          {pokemonState.status === 'loading' ? (
            <Skeleton className="mx-auto h-5 w-40" />
          ) : (
            <p className="text-sm font-medium text-foreground">{pairLabel}</p>
          )}
          <p className="font-mono text-xs text-muted-foreground tabular-nums">
            {dialTempState.kind === 'zero'
              ? 'Zero displays a Poké Ball'
              : `${formatDexNumber(dialTempState.dexNumber)}${
                  pokemonState.status === 'ready'
                    ? ` · ${pokemonState.pokemon.types.join(' / ')}`
                    : ''
                }`}
          </p>
          {isClamped && (
            <p className="inline-flex items-center justify-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Clamped from {dialTempState.rawDexNumber} to #{MAX_POKEDEX_NUMBER}
            </p>
          )}
        </div>

        {/* Precision slider + +/- stepper */}
        <div className="w-full space-y-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Decrease dial temperature by 1"
              onClick={() => setDialValue((v) => clampValue(v - 1))}
              disabled={dialValue <= bounds.min}
              className="h-8 w-8"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>

            <Slider
              value={[dialValue]}
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              aria-label="Dial temperature slider"
              onValueChange={(values) => {
                const next = values[0];
                if (next !== undefined) {
                  setDialValue(clampValue(next));
                }
              }}
              className="flex-1"
            />

            <Button
              variant="outline"
              size="icon"
              aria-label="Increase dial temperature by 1"
              onClick={() => setDialValue((v) => clampValue(v + 1))}
              disabled={dialValue >= bounds.max}
              className="h-8 w-8"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>

          {/* Preset jump controls to quickly test negative, zero, typical, and clamped */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {bounds.presets.map((preset) => {
              const isSelected = dialValue === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDialValue(preset)}
                  className={cn(
                    'rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums transition-colors cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isSelected
                      ? 'border-primary/50 bg-primary/15 text-foreground font-medium'
                      : 'border-border bg-secondary/50 text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  {formatShortTemperature(preset, unit)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inspect button */}
        <Button
          variant="outline"
          className="w-full"
          onClick={() => onInspectPokemon(dialTempState, 'Temperature dial')}
        >
          <span>Inspect Pokédex entry</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
