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

function center(box) {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function runViewport(browser, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  const failed = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("requestfailed", (req) => failed.push(`${req.url()} ${req.failure()?.errorText || ""}`));

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForSelector("#clock-in-btn", { timeout: 10000 });

  for (const asset of [...ASSETS, ...FOOD_ASSETS]) {
    const res = await page.request.get(new URL(asset, BASE).href);
    if (!res.ok()) fail(`${viewport.name}: asset ${asset} status ${res.status()}`);
    const buf = await res.body();
    if (buf.length < 1000) fail(`${viewport.name}: asset ${asset} too small`);
  }

  await page.click("#clock-in-btn");
  await page.waitForSelector("#game-screen:not(.hidden)");
  await page.waitForFunction(() => window.NightShiftMarket?.imagesLoaded?.());
  await page.evaluate(() => window.NightShiftMarket.pauseScares());
  await page.waitForTimeout(250);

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

  const tabs = await page.locator(".station-btn, .station-nav").count();
  if (tabs) fail(`${viewport.name}: station switcher tabs are still present`);

  const audio = await page.evaluate(() => window.NightShiftMarket.audioState());
  if (!audio.unlocked || !audio.scoreRunning) fail(`${viewport.name}: soundtrack did not start`);

  const roam = await page.evaluate(() => window.NightShiftMarket.roamState());
  if (roam.mode !== "roam") fail(`${viewport.name}: shift did not start in the 3D store`);
  if (!roam.canvas || roam.canvas.avg < 12 || roam.canvas.litRatio < 0.2 || roam.canvas.colors < 40) {
    fail(`${viewport.name}: 3D canvas looks blank (${JSON.stringify(roam.canvas)})`);
  }
  const canvasBox = await page.locator("#store-canvas").boundingBox();
  if (!canvasBox || canvasBox.width < 200 || canvasBox.height < 120) {
    fail(`${viewport.name}: 3D canvas did not size to the play area`);
  }

  const beforeWalk = roam.pose;
  await page.keyboard.down("w");
  await page.waitForTimeout(420);
  await page.keyboard.up("w");
  const afterWalk = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
  if (Math.hypot(afterWalk.x - beforeWalk.x, afterWalk.z - beforeWalk.z) < 0.25) {
    fail(`${viewport.name}: WASD walking did not move the player`);
  }

  const lookBox = viewport.width < 1000 ? await page.locator("#look-zone").boundingBox() : canvasBox;
  if (!lookBox) fail(`${viewport.name}: look surface missing`);
  const lookStart = {
    x: lookBox.x + lookBox.width * 0.55,
    y: lookBox.y + lookBox.height * 0.42,
  };
  const lookEnd = viewport.height > viewport.width
    ? { x: lookStart.x, y: lookStart.y + 70 }
    : { x: lookStart.x + 90, y: lookStart.y };
  await page.mouse.move(lookStart.x, lookStart.y);
  await page.mouse.down();
  await page.mouse.move(lookEnd.x, lookEnd.y, { steps: 6 });
  await page.mouse.up();
  const afterLook = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
  if (Math.abs(afterLook.yaw - afterWalk.yaw) < 0.08 && Math.abs(afterLook.pitch - afterWalk.pitch) < 0.08) {
    fail(`${viewport.name}: drag look did not turn the camera`);
  }

  if (viewport.width < 1000) {
    await page.evaluate(() => document.exitPointerLock?.());
    await page.evaluate(() => window.NightShiftMarket.setPose({ x: 0.15, z: 7.55, yaw: 0, pitch: -0.04 }));
    const stick = await page.locator("#move-stick").boundingBox();
    if (!stick) fail(`${viewport.name}: touch thumbstick missing`);
    const start = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
    const origin = center(stick);
    await page.mouse.move(origin.x, origin.y);
    await page.mouse.down();
    const stickEnd = viewport.height > viewport.width
      ? { x: origin.x + stick.width * 0.32, y: origin.y }
      : { x: origin.x, y: origin.y - stick.height * 0.32 };
    await page.mouse.move(stickEnd.x, stickEnd.y, { steps: 5 });
    await page.waitForTimeout(380);
    await page.mouse.up();
    const afterStick = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
    if (Math.hypot(afterStick.x - start.x, afterStick.z - start.z) < 0.2) {
      fail(`${viewport.name}: thumbstick did not move the player`);
    }

    const look = await page.locator("#look-zone").boundingBox();
    if (!look) fail(`${viewport.name}: look-drag zone missing`);
    const beforeZoneLook = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
    const zoneStart = { x: look.x + look.width * 0.45, y: look.y + look.height * 0.4 };
    const zoneEnd = viewport.height > viewport.width
      ? { x: zoneStart.x, y: zoneStart.y + 56 }
      : { x: zoneStart.x + 56, y: zoneStart.y };
    await page.mouse.move(zoneStart.x, zoneStart.y);
    await page.mouse.down();
    await page.mouse.move(zoneEnd.x, zoneEnd.y, { steps: 5 });
    await page.mouse.up();
    const afterZoneLook = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
    if (
      Math.abs(afterZoneLook.yaw - beforeZoneLook.yaw) < 0.05 &&
      Math.abs(afterZoneLook.pitch - beforeZoneLook.pitch) < 0.05
    ) {
      fail(`${viewport.name}: look-drag did not turn the camera`);
    }
  }

  const stations = [
    { id: "checkout", prompt: "Interact: Run Checkout" },
    { id: "aisle", prompt: "Interact: Stock Shelves" },
    { id: "cleanup", prompt: "Interact: Mop Spill" },
  ];

  for (const station of stations) {
    await page.evaluate(() => window.NightShiftMarket.setPose({ x: 0.15, z: 7.55, yaw: 0, pitch: -0.04 }));
    const walked = await page.evaluate((id) => window.NightShiftMarket.walkToward(id), station.id);
    if (walked?.near?.id !== station.id) {
      fail(`${viewport.name}: could not walk up to ${station.id} (${JSON.stringify(walked)})`);
    }
    const prompt = await page.locator("#interact-prompt").innerText();
    if (!prompt.includes(station.prompt)) {
      fail(`${viewport.name}: missing prompt for ${station.id}: ${prompt}`);
    }
    const leftPose = walked.pose;
    if (viewport.width < 1000) {
      const interact = page.locator("#interact-btn");
      if (await interact.isHidden()) fail(`${viewport.name}: interact button hidden near ${station.id}`);
      await interact.click();
    } else {
      await page.keyboard.press("e");
    }
    await page.waitForFunction(() => window.NightShiftMarket.getState().mode === "station");
    const entered = await page.evaluate(() => window.NightShiftMarket.getState());
    if (entered.station !== station.id) fail(`${viewport.name}: entered ${entered.station}, expected ${station.id}`);

    if (station.id === "checkout") {
      const foodCount = await page.locator(".grocery-item .food-art").count();
      if (foodCount < 1) fail(`${viewport.name}: checkout food images missing`);
      await page.evaluate(() => {
        const api = window.NightShiftMarket;
        while (api.getState().customer?.items.some((item) => !item.scanned)) api.scanNext();
        api.ringUp();
      });
    }

    if (station.id === "aisle") {
      const bg = await page.getAttribute("#scene-bg", "src");
      if (!bg.includes("station_aisle.png")) fail(`${viewport.name}: stocking scene missing`);
      const slot = page.locator(".shelf-slot:not(.filled)").first();
      const slotId = await slot.getAttribute("data-id");
      const color = await page.evaluate((id) => window.NightShiftMarket.getState().slots.find((s) => s.id === id)?.color, slotId);
      const box = page.locator(`.stock-box`).filter({ has: page.locator(".food-art") }).first();
      const matching = await page.evaluate((need) => {
        const boxEl = [...document.querySelectorAll(".stock-box")].find((el) => {
          const uid = el.dataset.uid;
          return window.NightShiftMarket.getState().crate.find((entry) => entry.uid === uid)?.color === need;
        });
        return boxEl?.dataset.uid || null;
      }, color);
      if (!matching) fail(`${viewport.name}: no matching stock box for tap`);
      const tapBox = center(await page.locator(`.stock-box[data-uid="${matching}"]`).boundingBox());
      const tapSlot = center(await slot.boundingBox());
      await page.mouse.click(tapBox.x, tapBox.y);
      await page.mouse.click(tapSlot.x, tapSlot.y);
      const filledTap = await page.evaluate((id) => window.NightShiftMarket.getState().slots.find((s) => s.id === id)?.filled, slotId);
      if (!filledTap) fail(`${viewport.name}: stocking tap did not fill a gap`);

      const next = await page.evaluate(() => {
        const state = window.NightShiftMarket.getState();
        const slot = state.slots.find((entry) => !entry.filled);
        const box = state.crate.find((entry) => entry.color === slot?.color);
        return slot && box ? { slot: slot.id, uid: box.uid } : null;
      });
      if (next) {
        const dragBox = center(await page.locator(`.stock-box[data-uid="${next.uid}"]`).boundingBox());
        const dragSlot = center(await page.locator(`.shelf-slot[data-id="${next.slot}"]`).boundingBox());
        await page.mouse.move(dragBox.x, dragBox.y);
        await page.mouse.down();
        await page.mouse.move(dragSlot.x, dragSlot.y, { steps: 8 });
        await page.mouse.up();
        const filledDrag = await page.evaluate((id) => window.NightShiftMarket.getState().slots.find((s) => s.id === id)?.filled, next.slot);
        if (!filledDrag) fail(`${viewport.name}: stocking drag did not fill a gap`);
      }
      void box;
    }

    if (station.id === "cleanup") {
      const bg = await page.getAttribute("#scene-bg", "src");
      if (!bg.includes("station_cleanup.png")) fail(`${viewport.name}: cleanup scene missing`);
      const messBefore = await page.evaluate(() => window.NightShiftMarket.getState().messes.length);
      if (messBefore < 1) fail(`${viewport.name}: no mess`);
      await page.evaluate(() => window.NightShiftMarket.cleanFirstMess());
    }

    await page.click("#back-to-store");
    await page.waitForFunction(() => window.NightShiftMarket.getState().mode === "roam");
    const returned = await page.evaluate(() => window.NightShiftMarket.roamState().pose);
    if (Math.hypot(returned.x - leftPose.x, returned.z - leftPose.z) > 0.05) {
      fail(`${viewport.name}: back to store did not restore position`);
    }
    if (Math.abs(returned.yaw - leftPose.yaw) > 0.02) {
      fail(`${viewport.name}: back to store did not restore facing`);
    }
  }

  await page.evaluate(() => {
    window.NightShiftMarket.holdScare();
  });
  await page.waitForFunction(() => {
    const overlay = document.getElementById("scare-overlay");
    return overlay && !overlay.hidden;
  });
  const roamScare = await page.evaluate(() => window.NightShiftMarket.audioState().lastScream);
  if (!roamScare?.variant) fail(`${viewport.name}: roam jump scare scream did not play`);
  await page.evaluate(() => window.NightShiftMarket.releaseHold());
  await page.waitForFunction(() => document.getElementById("scare-overlay").hidden, null, { timeout: 2500 });

  await page.evaluate(() => window.NightShiftMarket.switchStation("checkout"));
  await page.evaluate(() => window.NightShiftMarket.holdScare());
  await page.waitForFunction(() => !document.getElementById("scare-overlay").hidden);
  const stationScare = await page.getAttribute("#scare-img", "src");
  if (!stationScare.includes("scare_checkout.png")) {
    fail(`${viewport.name}: station scare overlay used ${stationScare}`);
  }
  await page.evaluate(() => window.NightShiftMarket.releaseHold());
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.NightShiftMarket.getState().mode === "roam");

  await page.evaluate(() => window.NightShiftMarket.holdBlackout());
  await page.waitForTimeout(80);
  const dark = await page.evaluate(() => window.NightShiftMarket.roamState().canvas);
  if (!dark?.blackout || dark.avg > 18) fail(`${viewport.name}: blackout did not darken the 3D store (${JSON.stringify(dark)})`);
  await page.evaluate(() => window.NightShiftMarket.releaseHold());

  await page.click("#mute-btn");
  const muted = await page.getAttribute("#mute-btn", "aria-pressed");
  if (muted !== "true") fail(`${viewport.name}: mute failed`);
  const mutedAudio = await page.evaluate(() => window.NightShiftMarket.audioState());
  if (!mutedAudio.muted) fail(`${viewport.name}: soundtrack mute failed`);

  if (failed.length) fail(`${viewport.name}: failed requests: ${failed.join(" | ")}`);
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
