import { chromium } from "playwright";

const BASE = process.env.GAME_URL || "http://127.0.0.1:4173";
const VIEWPORTS = [
  { name: "mobile-landscape", width: 915, height: 412 },
  { name: "mobile-portrait", width: 412, height: 915 },
  { name: "desktop", width: 1280, height: 800 },
];

const ASSETS = [
  "/assets/station_checkout.png",
  "/assets/station_aisle.png",
  "/assets/station_cleanup.png",
  "/assets/scare_checkout.png",
  "/assets/scare_aisle.png",
  "/assets/scare_cleanup.png",
];

const FOOD_ASSETS = [
  "/assets/food_milk.png",
  "/assets/food_cereal.png",
  "/assets/food_soup.png",
  "/assets/food_bread.png",
  "/assets/food_jam.png",
  "/assets/food_bottle.png",
  "/assets/food_produce.png",
  "/assets/mop_hands.png",
];

function fail(message) {
  throw new Error(message);
}

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(BASE);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  fail(`Server not reachable at ${BASE}`);
}

async function runViewport(browser, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForSelector("#clock-in-btn", { timeout: 10000 });

  for (const asset of [...ASSETS, ...FOOD_ASSETS]) {
    const res = await page.request.get(new URL(asset, BASE).href);
    if (!res.ok()) fail(`${viewport.name}: asset ${asset} status ${res.status()}`);
    const buf = await res.body();
    if (buf.length < 1000) fail(`${viewport.name}: asset ${asset} too small`);
  }

  const loaded = await page.evaluate(async (assets) => {
    const results = [];
    for (const src of assets) {
      const ok = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth === 1280 && img.naturalHeight === 720);
        img.onerror = () => resolve(false);
        img.src = src;
      });
      results.push({ src, ok });
    }
    return results;
  }, ASSETS);
  for (const item of loaded) {
    if (!item.ok) fail(`${viewport.name}: image failed ${item.src}`);
  }

  await page.click("#clock-in-btn");
  await page.waitForSelector("#game-screen:not(.hidden)");
  await page.waitForFunction(() => window.NightShiftMarket?.imagesLoaded?.());
  const orientation = await page.evaluate(() => {
    const app = document.getElementById("app");
    const rotated = document.documentElement.classList.contains("rotated-landscape");
    return {
      rotated,
      appWidth: app.offsetWidth,
      appHeight: app.offsetHeight,
      viewportPortrait: window.innerHeight > window.innerWidth,
    };
  });
  if (orientation.viewportPortrait) {
    if (!orientation.rotated) fail(`${viewport.name}: portrait viewport was not rotated into landscape`);
    if (orientation.appWidth <= orientation.appHeight) {
      fail(`${viewport.name}: rotated game is not landscape (${orientation.appWidth}x${orientation.appHeight})`);
    }
  } else if (orientation.rotated) {
    fail(`${viewport.name}: landscape viewport was rotated`);
  }
  const audio = await page.evaluate(() => window.NightShiftMarket.audioState());
  if (!audio.unlocked || !audio.scoreRunning) fail(`${viewport.name}: soundtrack did not start`);
  const foodCount = await page.locator(".grocery-item .food-art").count();
  if (foodCount < 1) fail(`${viewport.name}: checkout food images missing`);

  const checkoutBg = await page.getAttribute("#scene-bg", "src");
  if (!checkoutBg.includes("station_checkout.png")) {
    fail(`${viewport.name}: checkout scene missing`);
  }

  await page.evaluate(() => {
    const api = window.NightShiftMarket;
    const state = api.getState();
    if (!state.customer) throw new Error("no customer");
    while (api.getState().customer?.items.some((item) => !item.scanned)) api.scanNext();
    api.ringUp();
  });

  await page.evaluate(() => window.NightShiftMarket.switchStation("aisle"));
  await page.waitForFunction(() => document.getElementById("scene-bg").src.includes("station_aisle.png"));
  const emptyBefore = await page.evaluate(() => window.NightShiftMarket.getState().emptySlots);
  if (emptyBefore < 1) fail(`${viewport.name}: no empty slots`);
  await page.evaluate(() => window.NightShiftMarket.fillNextSlot());
  const emptyAfter = await page.evaluate(() => window.NightShiftMarket.getState().emptySlots);
  if (emptyAfter !== emptyBefore - 1) fail(`${viewport.name}: slot did not fill`);

  await page.evaluate(() => window.NightShiftMarket.switchStation("cleanup"));
  await page.waitForFunction(() => document.getElementById("scene-bg").src.includes("station_cleanup.png"));
  const messBefore = await page.evaluate(() => window.NightShiftMarket.getState().messes.length);
  if (messBefore < 1) fail(`${viewport.name}: no mess`);
  await page.evaluate(() => window.NightShiftMarket.cleanFirstMess());

  const screamVariants = [];
  for (const station of ["checkout", "aisle", "cleanup"]) {
    await page.evaluate((next) => {
      window.NightShiftMarket.releaseHold();
      window.NightShiftMarket.switchStation(next);
      window.NightShiftMarket.holdScare();
    }, station);
    await page.waitForFunction(() => {
      const overlay = document.getElementById("scare-overlay");
      return overlay && !overlay.hidden;
    });
    const scream = await page.evaluate(() => window.NightShiftMarket.audioState().lastScream);
    if (!scream?.variant) fail(`${viewport.name}: ${station} jump scare scream did not play`);
    screamVariants.push(scream.variant);
    const scareSrc = await page.getAttribute("#scare-img", "src");
    if (!scareSrc.includes(`scare_${station}.png`)) {
      fail(`${viewport.name}: scare overlay used ${scareSrc}`);
    }
    await page.evaluate(() => window.NightShiftMarket.releaseHold());
    await page.waitForFunction(() => document.getElementById("scare-overlay").hidden, null, {
      timeout: 2500,
    });
  }
  if (new Set(screamVariants).size < 2) {
    fail(`${viewport.name}: jump scare screams did not vary (${screamVariants.join(", ")})`);
  }

  await page.click("#mute-btn");
  const muted = await page.getAttribute("#mute-btn", "aria-pressed");
  if (muted !== "true") fail(`${viewport.name}: mute failed`);
  const mutedAudio = await page.evaluate(() => window.NightShiftMarket.audioState());
  if (!mutedAudio.muted) fail(`${viewport.name}: soundtrack mute failed`);

  await page.keyboard.press("1");
  const station = await page.evaluate(() => window.NightShiftMarket.getState().station);
  if (station !== "checkout") fail(`${viewport.name}: keyboard station switch failed`);

  if (errors.length) fail(`${viewport.name}: console errors: ${errors.join(" | ")}`);
  await page.close();
  return { viewport: viewport.name, ok: true };
}

await waitForServer();
const browser = await chromium.launch({
  headless: true,
  channel: "chrome",
  args: ["--autoplay-policy=no-user-gesture-required"],
});
const results = [];
try {
  for (const viewport of VIEWPORTS) {
    results.push(await runViewport(browser, viewport));
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ ok: true, results }, null, 2));
