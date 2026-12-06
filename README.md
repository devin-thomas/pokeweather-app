# PokéWeather

Search a city and see its current temperature, today's high and today's low. Each one is paired with the Pokémon whose National Pokédex number matches the number on screen. 75°F shows #75, and switch to °C and it follows the unit you picked.

**Live:** https://pokeweather.pages.dev

## Behavior

- Units: °F / °C toggle in the header. Kelvin is an optional extra in the settings menu (gear icon).
- Negative temperatures show the Pokémon for the absolute value, with its artwork color-inverted.
- Exactly 0° shows a Poké Ball instead of a Pokémon.
- Numbers above the highest Pokédex entry are clamped, and the app says so.
- Quick-pick chips for ten featured cities, plus an hourly view, a 7-day view, a Pokédex detail dialog with the cry, and a temperature dial.
- Dark mode by default, with a light option in settings. Location is only requested when you tap "My location".

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build      # outputs to dist/
```

No API keys or environment variables are needed.

## Data sources and credits

- Weather and city search: [Open-Meteo](https://open-meteo.com/) (forecast and geocoding APIs), licensed CC BY 4.0, free for non-commercial use.
- "My location" place names: [BigDataCloud](https://www.bigdatacloud.com/) free client-side reverse geocoding.
- Pokémon data, cries and artwork: [PokéAPI](https://pokeapi.co/) and the [PokéAPI sprites repository](https://github.com/PokeAPI/sprites).
- Fonts: Plus Jakarta Sans and JetBrains Mono via Google Fonts.
- UI: React, Vite, Tailwind CSS, Radix UI primitives (shadcn/ui style components), lucide-react icons and Motion.

## Built with Google AI Studio

This app was built with Google AI Studio during Starter Pack Phase 1 (a role-played new-learner run of https://starter.uppercut-labs.com/ with Grok Bot as companion). The first build used a one-sentence prompt; this is the second, refined build. The prompts are kept in the private progress record for that run. The source was exported, cleaned up (AI Studio and Gemini boilerplate removed), and is deployed on Cloudflare Pages from this repository.

## Disclaimer

PokéWeather is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by Nintendo, Game Freak, Creatures Inc. or The Pokémon Company. Pokémon and all related names and artwork are trademarks and copyrights of their respective owners and are shown here only to illustrate the idea. If you are a rights holder with a concern, please open an issue.

## License

The source code is released under the [MIT License](LICENSE). The license does not cover Pokémon names, artwork or cries, or third-party data and fonts, which belong to their respective owners and are used under their own terms.
