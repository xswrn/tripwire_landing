# TripWire website

```sh
npm ci
npm run dev
```

Run `npm run build` to create the static website in `dist/`. Use `npm run preview` to preview that build.

The download links use the Windows x64 installer from GitHub release v1. To override it, set `VITE_TRIPWIRE_INSTALLER_URL` to a direct installer URL in `.env.local`. Restart the dev server or rebuild after changes.
