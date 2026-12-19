# Night Shift Market

A playable late-shift grocery clerk sim. Work checkout, restock, and cleanup from 10:00 PM to 2:00 AM while the fluorescents flicker and the store refuses to stay empty.

## Play

```bash
npm install
npm run dev
```

Open the local URL, choose a scare frequency, and clock in.

- **Checkout:** drag or tap groceries across the red scanner, then ring up the customer.
- **Stock:** drag or tap matching boxes from the crate into empty shelf slots.
- **Clean:** scrub spills on the checkerboard floor until they clear.
- **Stations:** tap the bottom switcher or press `1` / `2` / `3`.
- **Mute:** HUD button or `M`.

Audio is generated with the Web Audio API and unlocks on Clock In. No external sound files are used.

## Build

```bash
npm run build
npm run preview
```
