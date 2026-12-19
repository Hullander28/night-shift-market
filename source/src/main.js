import { NightShiftGame } from "./game.js";

const game = new NightShiftGame();
game.boot().catch((error) => {
  console.error(error);
  const boot = document.getElementById("boot-screen");
  if (boot) boot.innerHTML = `<p class="boot-label">Could not open the store.</p>`;
});
