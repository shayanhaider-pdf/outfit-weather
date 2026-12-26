# OutFitWeather

A Progressive Web App (PWA) that shows users what to wear based on current weather at their location.

## Features

- 🌡️ Real-time weather data from Open-Meteo API
- 👔 Emoji-based outfit recommendations with friendly one-liners
- 📍 GPS location detection with reverse geocoding
- 🔄 Pull-to-refresh for updated weather
- 📱 PWA support - installable on mobile devices
- ⏰ Now/Today/Tomorrow outfit views
- 🌙 Adaptive backgrounds based on weather conditions
- ♿ Accessible with WCAG AA compliance

## Quick Start

```bash
# Run the setup script
./init.sh
```

The script will:
1. Check Node.js version (requires 20+)
2. Install dependencies
3. Build the React app
4. Start the development server

## Manual Setup

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Type check
npm run check
```

## Tech Stack

- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS
- **PWA**: Service Worker with offline caching
- **API**: Open-Meteo (weather) + Reverse Geocoding
- **Location**: Browser Geolocation API

## Project Structure

```
outfit-weather/
├── public/          # Static assets, PWA manifest
├── src/             # React components
│   ├── components/  # Reusable components
│   ├── hooks/       # Custom React hooks
│   ├── lib/         # Utilities, API clients
│   └── App.tsx      # Main app component
├── prompts/         # Agent prompts and specs
└── features.db      # Feature database (SQLite)
```

## Editorial wardrobe

The canonical [Ripped Editorial Wardrobe specification](prompts/ripped-editorial-wardrobe-v1.md) defines one transparent PNG per garment, faithful source details, ripped white magazine-paper edges, analog print character, and the planned image-generation pipeline. The wardrobe panel supports local original-photo storage and importing finished transparent PNGs. Approved images can replace matching recommendation emojis; missing images retain the emoji fallback. Automated image generation and fine-grained weather suitability are not yet connected.

## Prototype milestone (26 December 2026)

The latest HTML experiments establish **two required features for the end product**: a freely draggable editorial outfit canvas and the V6 weather engine with best-match-first ranked browsing of feasible alternatives. Both are prototypes, not yet integrated into the React app. Visual styling is intentionally deferred.

- [Original draggable editorial outfit demo](docs/prototypes/2026-12-26/editorial-outfit.html)
- [Latest V6 engine and ranked outfit browser](docs/prototypes/2026-12-26/outfit-weather-lab-v6.html)
- [Complete version archive and reference images](docs/prototypes/2026-12-26/README.md)
- [Product requirements, version history and next steps](docs/prototype-milestone-2026-12-26.md)

Download the standalone HTML files and open them locally to test. Run `node docs/prototypes/2026-12-26/verify-ranking.cjs` to repeat the 87-case solver ranking check. The existing React app and editorial asset specification remain intact.

## Development

The development server runs on `http://localhost:5173`.

### PWA Testing

To test PWA features:
1. Open DevTools → Application
2. Check Service Worker status
3. Test manifest validity
4. Test offline mode in Network tab

## License

MIT
