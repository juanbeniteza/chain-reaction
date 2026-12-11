# Chain Reaction

A single-room physics toy made with Vite, TypeScript, Matter.js, and SVG. Connect the red ball on the left to the light switch on the right. The ball can hit it directly or set off a chain of collisions that finishes the job.

## Local play

Use Node.js 22.18+ or 24+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The opening machine has a gap. Press **Run** to see where the ball goes. **Reset** restores your build, even mid-run.

- Drag a part from the palette, or tap it to add it. Select a piece to rotate or delete it. Keyboard shortcuts include R, Shift + R, Delete, and Ctrl/Cmd + Z.
- Ramps, toasters, and springs stay fixed. A seesaw pivots around its central bolt. To load a toaster, drag toast onto the slot. Land a block on the red lever to launch it.
- The red ball has a fixed starting spot. Extra balls are blue. The shaded area above and around the switch must stay empty during building. Moving parts can enter it during a run.
- **Clear** removes everything except the starting ball. You can undo it.
- **Watch demo** plays an example. **Back to build** or Escape restores your puzzle and undo history. A demo does not count as a solve.
- **Share** copies the build into the URL fragment. Open it in another tab to edit an independent copy. A localhost URL works on the same machine. To share across devices, serve the static output from a reachable address and copy the link from there.

## Verification

```sh
npm test
npx playwright install chromium
npm run test:browser
```

The browser test builds the game, starts a temporary Vite preview, checks that the untouched puzzle and an unrelated toaster launch both fail, tests the demo and placement rules, then solves the puzzle, resets it and opens an editable shared copy. Use `npm run build` to generate the static site in `dist/`.
