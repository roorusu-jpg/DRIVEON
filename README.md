# DRIVEON

**WORK. FOCUS. DRIVE.**

A browser-based focus timer and Japan-wide driving journey project.

## Development stack

- React + TypeScript + Vite
- Leaflet / OpenStreetMap planned for the interactive road map
- Municipal and office datasets will be maintained as separate, verifiable data assets
- Backend and persistent player data will be designed in a later stage

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Security

- Never commit API keys, passwords, database URLs, or other secrets.
- Configure secrets as environment variables in the hosting provider.
- The route preview in the initial screen is a placeholder. Nationwide road routing and municipal-office visits are not implemented yet.

## Planned milestones

1. Establish the responsive timer and application shell.
2. Add work / break sessions and reliable progress persistence.
3. Integrate an interactive road map.
4. Prepare and validate municipality, ward-office, city-hall, and ferry datasets.
5. Build and test the full Japan loop route.
6. Add vehicle collection, mileage rewards, regional souvenirs, and passenger interactions.
7. Deploy the production app.
