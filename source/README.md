# Night Shift Market

A playable late-shift grocery clerk sim. Work checkout, restock, and cleanup from 10:00 PM to 2:00 AM while the fluorescents flicker and the store refuses to stay empty.

## Play

```bash
npm install
npm run dev
```

Open the local URL, choose a scare frequency, and clock in.

- **Walk the store:** `WASD` or arrows, drag to look, `E` / `Space` / `Q` to interact. On a phone, use the left thumbstick, drag the right side to look, and tap Interact.
- **Steam Deck:** left stick moves, right stick looks, `A` interacts, `B` leaves a station.
- **Checkout:** drag or tap groceries across the red scanner, then ring up the customer.
- **Stock:** drag or tap matching boxes from the crate into empty shelf slots.
- **Clean:** scrub spills on the checkerboard floor until they clear.
- **Stations:** walk up to Checkout, Stocking, or Cleanup and interact. Use Back to Store or `Esc` to return to the same spot.
- **Mute:** HUD button or `M`.

Audio is generated with the Web Audio API and unlocks on Clock In. No external sound files are used.

## Build

```bash
npm run build
npm run preview
```
