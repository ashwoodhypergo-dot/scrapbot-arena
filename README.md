# ScrapBot Arena

**100% offline, single-player 2D physics bot-building & battle game** built with vanilla JavaScript, HTML5 Canvas, Web Audio API synthesis, and bundled local fonts (**428 KB total production build** — well under 20 MB).

## Features
- **Build Bot Workshop:** Up to 5 custom presets, 4 chassis (`Wedge`, `Crawler`, `Tank`, `Titan`), 4 wheel types (`Roller`, `Monster`, `Spiked`, `Gyro`), 6 weapons (`Circular Saw`, `Piston Hammer`, `Harpoon Flipper`, `Scrap Rocket`, `Laser Torch`, `Tesla Coil`), 5 gadgets (`Nitro Booster`, `Steel Shield`, `Repulsor Pulse`, `Auto-Welder`, `Magnet Anchor`), 8 hull paints, 4 Auto-Pilot AI styles, upgrades (`Lv.1 → Lv.5`), duplicate fusion, and selling.
- **Custom Arena Maker:** 4 preset arenas (`Scrapyard Flat`, `Twin Ramps`, `Spike Pit`, `Bounce Dome`) plus editable custom trap arenas (`Left/Right Ramp`, `Bounce Pad`, `Floor Spikes`, `Pin Bumper`).
- **32 Pre-coded Campaign Bots + Endless Waves:** 4 leagues (`Bronze`, `Silver`, `Gold`, `Legend`) with 4 boss encounters (`IRON JAW`, `FURNACE KING`, `OVERDRIVE`, `KRONOS MK-IV`) and infinite procedural Quick Fight waves.
- **100% Offline PWA:** Service worker precaches every font, script, and asset locally; zero CDN dependencies; progress saved on-device (`localStorage` + JSON export/import).
- **Rewarded Ad Adapter (`src/game/ads.js`):** Cleanly isolated adapter with offline Demo Ad preview (`double_coins`, `revive_bot`, `free_crate`, `skip_timer`) ready to plug into CrazyGames, GameDistribution, Monetag, AdSense H5, or Capacitor AdMob.
- **English / हिन्दी UI** with bundled Latin + Devanagari fonts and mobile touch controls (`A/D/W/Space` + Auto-Pilot toggle).

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Live Demo
Published via GitHub Pages: **https://ashwoodhypergo-dot.github.io/scrapbot-arena/**
