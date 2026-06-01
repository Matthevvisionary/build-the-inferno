# Build the Inferno

Build the Inferno is a full-screen browser reaction game built with React, TypeScript, Vite, and Tailwind CSS. The player clicks timed target circles before they expire. Each hit increases the score, grows the combo, and raises the heat level, which feeds a live flame particle effect across the screen.

The result is a dark, arcade-like clicker experience with crosshair targets, glowing hit bursts, barbed-wire corners, a heat meter, and a score HUD styled with the Metal Mania display font.

## Gameplay

- Click the circles as they appear.
- Circles have a visible countdown ring and disappear if they time out.
- Consecutive hits build a combo and award more points.
- Missing a circle resets the combo and lowers heat.
- Higher heat makes the flames and screen glow more intense.

## Features

- Full-screen responsive play area.
- Timed target spawning with a limit on active circles.
- Score, combo, and heat state.
- Canvas-based flame particles driven by the heat value.
- SVG target graphics, hit bursts, and decorative barbed-wire corners.
- React Router catch-all 404 page.
- shadcn-style UI setup with toaster and tooltip providers already wired into the app shell.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- TanStack Query
- shadcn UI support packages

## Project Structure

```text
src/
  App.tsx                         App providers and routes
  main.tsx                        React entry point
  index.css                       Tailwind, font import, and theme tokens
  pages/
    Index.tsx                     Main Build the Inferno game screen
    NotFound.tsx                  404 fallback route
  components/
    game/
      FlameCanvas.tsx             Canvas flame particle system
      BarbwireCorner.tsx          SVG corner decorations
    ui/                           Reusable UI/toast/tooltip components
public/
  favicon.svg
  icons.svg
  robots.txt
```

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run linting:

```bash
npm run lint
```

## Notes

The core game logic currently lives in `src/pages/Index.tsx`. The flame animation is separated into `src/components/game/FlameCanvas.tsx`, and the barbed-wire frame decorations live in `src/components/game/BarbwireCorner.tsx`.
