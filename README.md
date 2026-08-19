# Nuraya Nights Static Website

## Run locally
Use any static server from the project root.

## Property sync
```bash
npm install
npm run sync
```

The sync script is intentionally strict and needs testing against the current StayDirect markup or official Uplisting API before production. `/data/properties-overrides.json` is the hand-maintained file and must not be overwritten.

## Production blockers
See `CONTENT-TODO.md`.
