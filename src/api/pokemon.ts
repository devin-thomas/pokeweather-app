import { z } from 'zod';
import { MAX_POKEDEX_NUMBER } from '@/src/lib/temperature';

const pokemonApiSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  height: z.number(),
  weight: z.number(),
  types: z.array(
    z.object({
      slot: z.number(),
      type: z.object({
        name: z.string(),
      }),
    }),
  ),
  stats: z.array(
    z.object({
      base_stat: z.number(),
      stat: z.object({
        name: z.string(),
      }),
    }),
  ),
  abilities: z.array(
    z.object({
      is_hidden: z.boolean(),
      ability: z.object({
        name: z.string(),
      }),
    }),
  ),
  sprites: z.object({
    front_default: z.string().nullable(),
    other: z
      .object({
        'official-artwork': z
          .object({
            front_default: z.string().nullable(),
          })
          .optional(),
      })
      .optional(),
  }),
  cries: z
    .object({
      latest: z.string().nullable().optional(),
      legacy: z.string().nullable().optional(),
    })
    .optional(),
});

const pokemonSpeciesApiSchema = z.object({
  names: z
    .array(
      z.object({
        name: z.string(),
        language: z.object({ name: z.string() }),
      }),
    )
    .optional()
    .default([]),
  genera: z
    .array(
      z.object({
        genus: z.string(),
        language: z.object({ name: z.string() }),
      }),
    )
    .optional()
    .default([]),
  flavor_text_entries: z
    .array(
      z.object({
        flavor_text: z.string(),
        language: z.object({ name: z.string() }),
      }),
    )
    .optional()
    .default([]),
  generation: z
    .object({
      name: z.string(),
    })
    .optional(),
});

export interface PokemonStat {
  readonly key: string;
  readonly label: string;
  readonly value: number;
}

export interface PokemonSummary {
  readonly id: number;
  readonly name: string;
  readonly types: readonly string[];
  readonly artworkUrl: string;
  readonly spriteUrl: string;
  readonly cryUrl: string | null;
}

export interface PokemonDetail extends PokemonSummary {
  readonly genus: string;
  readonly flavorText: string;
  readonly generationLabel: string;
  readonly heightMeters: number;
  readonly weightKg: number;
  readonly abilities: readonly { readonly name: string; readonly isHidden: boolean }[];
  readonly stats: readonly PokemonStat[];
}

export class PokemonApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PokemonApiError';
  }
}

const SPECIAL_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  'nidoran-f': 'Nidoran (F)',
  'nidoran-m': 'Nidoran (M)',
  'mr-mime': 'Mr. Mime',
  'mime-jr': 'Mime Jr.',
  'mr-rime': 'Mr. Rime',
  'farfetchd': "Farfetch'd",
  'sirfetchd': "Sirfetch'd",
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'type-null': 'Type: Null',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'tapu-koko': 'Tapu Koko',
  'tapu-lele': 'Tapu Lele',
  'tapu-bulu': 'Tapu Bulu',
  'tapu-fini': 'Tapu Fini',
  'flabebe': 'Flabébé',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
};

export function formatPokemonSlug(slug: string): string {
  const lower = slug.toLowerCase();
  const special = SPECIAL_DISPLAY_NAMES[lower];
  if (special) {
    return special;
  }
  return lower
    .split('-')
    .map((part) => (part.length > 0 ? part[0]!.toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function formatGenerationName(raw?: string): string {
  if (!raw) return 'National Dex';
  const parts = raw.split('-');
  const numeral = parts[1];
  if (!numeral) return 'National Dex';
  return `Generation ${numeral.toUpperCase()}`;
}

function formatStatLabel(statKey: string): string {
  switch (statKey) {
    case 'hp':
      return 'HP';
    case 'attack':
      return 'Attack';
    case 'defense':
      return 'Defense';
    case 'special-attack':
      return 'Sp. Atk';
    case 'special-defense':
      return 'Sp. Def';
    case 'speed':
      return 'Speed';
    default:
      return formatPokemonSlug(statKey);
  }
}

function cleanFlavorText(raw: string): string {
  return raw
    .replace(/\f/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getOfficialArtworkUrl(dexNumber: number): string {
  const clamped = Math.max(1, Math.min(MAX_POKEDEX_NUMBER, Math.round(dexNumber)));
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${clamped}.png`;
}

export function getSpriteUrl(dexNumber: number): string {
  const clamped = Math.max(1, Math.min(MAX_POKEDEX_NUMBER, Math.round(dexNumber)));
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${clamped}.png`;
}

const summaryCache = new Map<number, Promise<PokemonSummary>>();
const detailCache = new Map<number, Promise<PokemonDetail>>();

async function fetchRawPokemon(id: number) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!response.ok) {
    throw new PokemonApiError(`PokéAPI returned status ${response.status} for #${id}.`);
  }
  const json: unknown = await response.json();
  const parsed = pokemonApiSchema.safeParse(json);
  if (!parsed.success) {
    throw new PokemonApiError(`PokéAPI payload validation failed for #${id}.`);
  }
  return parsed.data;
}

export function fetchPokemonSummary(dexNumber: number): Promise<PokemonSummary> {
  const id = Math.max(1, Math.min(MAX_POKEDEX_NUMBER, Math.round(dexNumber)));
  const cached = summaryCache.get(id);
  if (cached) {
    return cached;
  }

  const request = fetchRawPokemon(id)
    .then((data): PokemonSummary => {
      const sortedTypes = [...data.types]
        .sort((a, b) => a.slot - b.slot)
        .map((t) => formatPokemonSlug(t.type.name));

      const artworkUrl =
        data.sprites.other?.['official-artwork']?.front_default ??
        data.sprites.front_default ??
        getOfficialArtworkUrl(id);

      const spriteUrl = data.sprites.front_default ?? getSpriteUrl(id);
      const cryUrl = data.cries?.latest ?? data.cries?.legacy ?? null;

      return {
        id: data.id,
        name: formatPokemonSlug(data.name),
        types: sortedTypes,
        artworkUrl,
        spriteUrl,
        cryUrl,
      };
    })
    .catch((error: unknown) => {
      summaryCache.delete(id);
      throw error;
    });

  summaryCache.set(id, request);
  return request;
}

export function fetchPokemonDetail(dexNumber: number): Promise<PokemonDetail> {
  const id = Math.max(1, Math.min(MAX_POKEDEX_NUMBER, Math.round(dexNumber)));
  const cached = detailCache.get(id);
  if (cached) {
    return cached;
  }

  const request = Promise.all([
    fetchRawPokemon(id),
    fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`)
      .then(async (res) => {
        if (!res.ok) return null;
        const json: unknown = await res.json();
        const parsed = pokemonSpeciesApiSchema.safeParse(json);
        return parsed.success ? parsed.data : null;
      })
      .catch(() => null),
  ])
    .then(([pokemonData, speciesData]): PokemonDetail => {
      const englishName = speciesData?.names.find((n) => n.language.name === 'en')?.name;
      const englishGenus = speciesData?.genera.find((g) => g.language.name === 'en')?.genus;
      const englishFlavors =
        speciesData?.flavor_text_entries.filter((f) => f.language.name === 'en') ?? [];
      const latestFlavor = englishFlavors[englishFlavors.length - 1]?.flavor_text;

      const sortedTypes = [...pokemonData.types]
        .sort((a, b) => a.slot - b.slot)
        .map((t) => formatPokemonSlug(t.type.name));

      const artworkUrl =
        pokemonData.sprites.other?.['official-artwork']?.front_default ??
        pokemonData.sprites.front_default ??
        getOfficialArtworkUrl(id);

      const spriteUrl = pokemonData.sprites.front_default ?? getSpriteUrl(id);
      const cryUrl = pokemonData.cries?.latest ?? pokemonData.cries?.legacy ?? null;

      const detail: PokemonDetail = {
        id: pokemonData.id,
        name: englishName ?? formatPokemonSlug(pokemonData.name),
        types: sortedTypes,
        artworkUrl,
        spriteUrl,
        cryUrl,
        genus: englishGenus ?? 'Pokémon',
        flavorText: latestFlavor
          ? cleanFlavorText(latestFlavor)
          : 'No Pokédex field description is available for this entry.',
        generationLabel: formatGenerationName(speciesData?.generation?.name),
        heightMeters: pokemonData.height / 10,
        weightKg: pokemonData.weight / 10,
        abilities: pokemonData.abilities.map((a) => ({
          name: formatPokemonSlug(a.ability.name),
          isHidden: a.is_hidden,
        })),
        stats: pokemonData.stats.map((s) => ({
          key: s.stat.name,
          label: formatStatLabel(s.stat.name),
          value: s.base_stat,
        })),
      };

      summaryCache.set(
        id,
        Promise.resolve({
          id: detail.id,
          name: detail.name,
          types: detail.types,
          artworkUrl: detail.artworkUrl,
          spriteUrl: detail.spriteUrl,
          cryUrl: detail.cryUrl,
        }),
      );

      return detail;
    })
    .catch((error: unknown) => {
      detailCache.delete(id);
      throw error;
    });

  detailCache.set(id, request);
  return request;
}
