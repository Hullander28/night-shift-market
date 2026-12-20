import { StoreAudio } from "./audio.js";
import { StoreWorld } from "./store3d.js";

const ASSET_ROOT = new URL("assets/", document.baseURI).href;

const ASSETS = {
  checkout: `${ASSET_ROOT}station_checkout.png`,
  aisle: `${ASSET_ROOT}station_aisle.png`,
  cleanup: `${ASSET_ROOT}station_cleanup.png`,
  scareCheckout: `${ASSET_ROOT}scare_checkout.png`,
  scareAisle: `${ASSET_ROOT}scare_aisle.png`,
  scareCleanup: `${ASSET_ROOT}scare_cleanup.png`,
  mopHands: `${ASSET_ROOT}mop_hands.png`,
};

const FOOD_IDS = ["milk", "cereal", "soup", "bread", "jam", "bottle", "produce"];

const STOCK_BY_COLOR = {
  blue: { id: "milk", name: "Milk" },
  yellow: { id: "cereal", name: "Cereal" },
  red: { id: "soup", name: "Soup" },
  green: { id: "produce", name: "Apples" },
};

function foodSrc(id) {
  return `${ASSET_ROOT}food_${id}.png`;
}

function foodMarkup(id) {
  return `<img class="food-art" src="${foodSrc(id)}" alt="" draggable="false" />`;
}

const SCARE_FOR = {
  checkout: ASSETS.scareCheckout,
  aisle: ASSETS.scareAisle,
  cleanup: ASSETS.scareCleanup,
};

const PRODUCTS = [
  { id: "milk", name: "Milk", price: 3.49 },
  { id: "cereal", name: "Cereal", price: 4.29 },
  { id: "soup", name: "Soup", price: 1.89 },
  { id: "bread", name: "Bread", price: 2.79 },
  { id: "jam", name: "Jam", price: 3.59 },
  { id: "bottle", name: "Juice", price: 2.49 },
  { id: "produce", name: "Apples", price: 2.19 },
];

const CUSTOMERS = ["Rin", "Omar", "June", "Pax", "Nell", "Ivo", "Sable", "Theo"];

function gameViewport() {
  const rotated = window.innerHeight > window.innerWidth;
  return {
    rotated,
    width: rotated ? window.innerHeight : window.innerWidth,
    height: rotated ? window.innerWidth : window.innerHeight,
  };
}

function applyGameOrientation() {
  const view = gameViewport();
  const root = document.documentElement;
  root.classList.toggle("rotated-landscape", view.rotated);
  root.classList.toggle("short-game", view.height <= 460);
  root.style.setProperty("--game-w", `${view.width}px`);
  root.style.setProperty("--game-h", `${view.height}px`);
  root.style.setProperty("--view-w", `${window.innerWidth}px`);
}

function isShortGame() {
  const view = gameViewport();
  return view.height <= 460 && view.width > view.height;
}

const SLOT_CATALOG = [
  {
    id: "r2a",
    x: 601 / 1280,
    y: 252 / 720,
    w: 54 / 1280,
    h: 78 / 720,
    color: "blue",
    fillX: 608 / 1280,
    fillY: 257 / 720,
    fillW: 40 / 1280,
    fillH: 71 / 720,
  },
  {
    id: "r2b",
    x: 988 / 1280,
    y: 252 / 720,
    w: 96 / 1280,
    h: 78 / 720,
    color: "yellow",
    fillX: 1014 / 1280,
    fillY: 256 / 720,
    fillW: 44 / 1280,
    fillH: 72 / 720,
  },
  {
    id: "r3a",
    x: 390 / 1280,
    y: 358 / 720,
    w: 46 / 1280,
    h: 86 / 720,
    color: "yellow",
    fillX: 392 / 1280,
    fillY: 363 / 720,
    fillW: 48 / 1280,
    fillH: 80 / 720,
  },
  {
    id: "r3a2",
    x: 440 / 1280,
    y: 358 / 720,
    w: 46 / 1280,
    h: 86 / 720,
    color: "blue",
    fillX: 444 / 1280,
    fillY: 364 / 720,
    fillW: 43 / 1280,
    fillH: 79 / 720,
  },
  {
    id: "r3b",
    x: 966 / 1280,
    y: 358 / 720,
    w: 48 / 1280,
    h: 86 / 720,
    color: "red",
    fillX: 967 / 1280,
    fillY: 363 / 720,
    fillW: 48 / 1280,
    fillH: 80 / 720,
  },
  {
    id: "r4a",
    x: 878 / 1280,
    y: 476 / 720,
    w: 46 / 1280,
    h: 86 / 720,
    color: "blue",
    fillX: 878 / 1280,
    fillY: 478 / 720,
    fillW: 45 / 1280,
    fillH: 83 / 720,
  },
  {
    id: "r4a2",
    x: 926 / 1280,
    y: 484 / 720,
    w: 58 / 1280,
    h: 78 / 720,
    color: "green",
    fillX: 923 / 1280,
    fillY: 503 / 720,
    fillW: 64 / 1280,
    fillH: 58 / 720,
  },
];

const SCANNER = {
  x: 692 / 1280,
  y: 432 / 720,
  w: 168 / 1280,
  h: 76 / 720,
};

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function spillMarkup(mess) {
  const seed = hashSeed(mess.id);
  const palettes = {
    milk: { body: "#7f97aa", rim: "#4d6272", shine: "#f7fcff", stain: "#6a8090", deep: "#6d8496" },
    tomato: { body: "#a8322c", rim: "#5c1412", shine: "#f0a090", stain: "#6e221c", deep: "#7a221c" },
    pickle: { body: "#6f8c2c", rim: "#314812", shine: "#e4ef9a", stain: "#3f5818", deep: "#4d6a1c" },
    mystery: { body: "#5c5638", rim: "#2a2e20", shine: "#d2c684", stain: "#34382a", deep: "#3d4430" },
  };
  const colors = palettes[mess.type];
  const remain = Math.max(0.06, 1 - mess.progress);
  const cleaned = mess.progress;
  const wobble = (i, count, scale, ox, oy, rx, ry) => {
    const angle = (i / count) * Math.PI * 2 + ((seed >> (i % 8)) % 9) * 0.05;
    const jag = 0.72 + ((seed >> (i % 11)) % 10) * 0.04;
    return [ox + Math.cos(angle) * rx * scale * jag, oy + Math.sin(angle) * ry * scale * jag];
  };
  const blob = (count, scale, ox, oy, rx, ry) => {
    const pts = Array.from({ length: count }, (_, i) => wobble(i, count, scale, ox, oy, rx, ry));
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length; i += 1) {
      const cur = pts[i];
      const next = pts[(i + 1) % pts.length];
      const cx = (cur[0] + next[0]) / 2 + (((seed >> i) % 7) - 3) * remain;
      const cy = (cur[1] + next[1]) / 2 + (((seed >> (i + 3)) % 5) - 2) * remain;
      d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${next[0].toFixed(1)} ${next[1].toFixed(1)}`;
    }
    return `${d} Z`;
  };
  const dripX = 24 + (seed % 48);
  const wipe = 10 + cleaned * 78;
  return `<svg viewBox="0 0 140 78" aria-hidden="true">
    <path d="${blob(16, 1.18 * remain, 70, 41, 54, 23)}" fill="${colors.stain}" opacity="${0.42 * remain}"/>
    <path d="${blob(20, remain, 68, 39, 46, 18)}" fill="${colors.body}" opacity="${0.92 * remain}"/>
    <path d="${blob(20, remain, 68, 39, 46, 18)}" fill="none" stroke="${colors.rim}" stroke-width="1.4" opacity="${0.55 * remain}"/>
    <path d="${blob(14, 0.78 * remain, 66, 38, 34, 13)}" fill="${colors.deep}" opacity="${0.42 * remain}"/>
    <path d="${blob(12, 0.55 * remain, 62, 36, 22, 8)}" fill="${colors.rim}" opacity="${0.28 * remain}"/>
    <ellipse cx="${48 + (seed % 18)}" cy="${32 + (seed % 5)}" rx="${20 * remain}" ry="${4.2 * remain}" fill="${colors.shine}" opacity="${0.38 * remain}"/>
    <ellipse cx="${dripX}" cy="${56 + (seed % 6)}" rx="${7 * remain}" ry="${3.2 * remain}" fill="${colors.body}" opacity="${0.7 * remain}"/>
    <ellipse cx="${dripX + 14}" cy="${60}" rx="${4 * remain}" ry="${2.2 * remain}" fill="${colors.rim}" opacity="${0.5 * remain}"/>
    <ellipse cx="${18 + (seed % 10)}" cy="${48}" rx="${3.4 * remain}" ry="${1.8 * remain}" fill="${colors.body}" opacity="${0.55 * remain}"/>
    <path d="M ${18} 46 Q ${wipe * 0.45} ${34 - cleaned * 4} ${wipe} 42" fill="none" stroke="rgba(236,244,248,${0.2 + cleaned * 0.7})" stroke-width="${3 + cleaned * 9}" stroke-linecap="round"/>
    <ellipse cx="${28 + cleaned * 40}" cy="40" rx="${8 + cleaned * 22}" ry="${3 + cleaned * 7}" fill="rgba(232,240,244,${cleaned * 0.42})"/>
    <circle cx="${34 + cleaned * 30}" cy="36" r="${1.4 + cleaned * 2.2}" fill="rgba(255,255,255,${cleaned * 0.55})"/>
    <circle cx="${48 + cleaned * 24}" cy="42" r="${1.1 + cleaned * 1.8}" fill="rgba(255,255,255,${cleaned * 0.45})"/>
  </svg>
  <span class="mess-progress">${Math.round(mess.progress * 100)}%</span>`;
}

const MESS_TYPES = [
  { id: "milk", label: "Spilled milk" },
  { id: "tomato", label: "Tomato sauce" },
  { id: "pickle", label: "Pickle jar" },
  { id: "mystery", label: "Mystery spill" },
];

const SHIFT_SECONDS = 210;
const IMG_W = 1280;
const IMG_H = 720;

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function money(n) {
  return `$${n.toFixed(2)}`;
}

function formatClock(elapsed, endless) {
  const minutes = Math.floor((elapsed / SHIFT_SECONDS) * 240);
  const total = 22 * 60 + minutes;
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  let h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const suffix = h >= 12 && h < 24 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const label = `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
  if (endless && elapsed >= SHIFT_SECONDS) return `${label} · OT`;
  return label;
}

export class NightShiftGame {
  constructor() {
    this.audio = new StoreAudio();
    this.els = {
      boot: document.getElementById("boot-screen"),
      title: document.getElementById("title-screen"),
      game: document.getElementById("game-screen"),
      end: document.getElementById("end-screen"),
      clockIn: document.getElementById("clock-in-btn"),
      endlessToggle: document.getElementById("endless-toggle"),
      mute: document.getElementById("mute-btn"),
      clock: document.getElementById("shift-clock"),
      pay: document.getElementById("shift-pay"),
      rating: document.getElementById("manager-rating"),
      pending: document.getElementById("pending-tasks"),
      stage: document.getElementById("stage"),
      scene: document.getElementById("scene"),
      bg: document.getElementById("scene-bg"),
      layer: document.getElementById("scene-layer"),
      canvas: document.getElementById("fx-canvas"),
      storeCanvas: document.getElementById("store-canvas"),
      roamUi: document.getElementById("roam-ui"),
      choreSummary: document.getElementById("chore-summary"),
      markers: document.getElementById("objective-markers"),
      prompt: document.getElementById("interact-prompt"),
      stick: document.getElementById("move-stick"),
      knob: document.getElementById("move-knob"),
      lookZone: document.getElementById("look-zone"),
      interactBtn: document.getElementById("interact-btn"),
      stationBar: document.getElementById("station-bar"),
      backBtn: document.getElementById("back-to-store"),
      veil: document.getElementById("light-veil"),
      banner: document.getElementById("station-banner"),
      work: document.getElementById("work-panel"),
      scare: document.getElementById("scare-overlay"),
      scareImg: document.getElementById("scare-img"),
      replay: document.getElementById("replay-btn"),
      endlessBtn: document.getElementById("endless-btn"),
    };
    this.images = {};
    this.state = this.freshState();
    this.raf = 0;
    this.lastTs = 0;
    this.drag = null;
    this.selectedItem = null;
    this.selectedBox = null;
    this.scrubbing = false;
    this.lastScrub = null;
    this.holdScrub = 0;
    this.mopEl = null;
    this.resizeObs = null;
    this.store = null;
    this.mode = "roam";
    this.savedPose = null;
    this.keys = new Set();
    this.stickVec = { x: 0, y: 0 };
    this.stickPointer = null;
    this.lookPointer = null;
    this.lookLast = null;
    this.mouseLook = false;
    this.stepDistance = 0;
    this.gamepadPrev = { a: false, b: false };
    this.scareToken = 0;
    this.scareEndTimer = 0;
  }

  freshState() {
    return {
      screen: "boot",
      station: "checkout",
      mode: "roam",
      scareFrequency: localStorage.getItem("nsm-scare") || "normal",
      endless: false,
      playing: false,
      elapsed: 0,
      pay: 0,
      rating: 100,
      customersServed: 0,
      slotsFilled: 0,
      messesCleaned: 0,
      scares: 0,
      customer: null,
      nextCustomerIn: 1.2,
      slots: [],
      crate: [],
      messes: [],
      nextMessIn: 6,
      nextRestockIn: 2,
      scareCooldown: 10,
      nextScareIn: 16,
      lastFlickerAt: -99,
      scareActive: false,
      scarePending: false,
      scarePlan: null,
      blackout: false,
      heartbeatUntil: 0,
      dimUntil: 0,
      flickerUntil: 0,
      ratingTick: 0,
    };
  }

  async boot() {
    applyGameOrientation();
    document.documentElement.style.setProperty("--title-art", `url("${ASSETS.checkout}")`);
    await this.preload();
    this.bindUi();
    this.applyMuteUi();
    this.els.boot.classList.add("hidden");
    this.showTitle();
    this.exposeDebug();
  }

  preload() {
    const entries = [
      ...Object.entries(ASSETS),
      ...FOOD_IDS.map((id) => [`food_${id}`, foodSrc(id)]),
    ];
    return Promise.all(
      entries.map(
        ([key, src]) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              this.images[key] = img;
              resolve();
            };
            img.onerror = () => reject(new Error(`Failed to load ${src}`));
            img.src = src;
          }),
      ),
    );
  }

  bindUi() {
    const freq = document.querySelector(`input[name="scare-frequency"][value="${this.state.scareFrequency}"]`);
    if (freq) freq.checked = true;

    this.els.clockIn.addEventListener("click", () => this.clockIn(false));
    this.els.replay.addEventListener("click", () => this.clockIn(false));
    this.els.endlessBtn.addEventListener("click", () => this.clockIn(true));
    this.els.mute.addEventListener("click", () => {
      const muted = this.audio.toggleMute();
      this.applyMuteUi(muted);
    });

    this.els.backBtn.addEventListener("click", () => this.exitStation());
    this.els.interactBtn.addEventListener("click", (event) => {
      event.preventDefault();
      this.tryInteract();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "m" || event.key === "M") {
        const muted = this.audio.toggleMute();
        this.applyMuteUi(muted);
      }
      if (event.key === "Escape") this.exitStation();
      if (this.mode === "roam" && (event.key === "e" || event.key === "E" || event.key === " " || event.key === "q" || event.key === "Q")) {
        event.preventDefault();
        this.tryInteract();
      }
      this.keys.add(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    });

    this.bindRoamControls();

    const relayout = () => this.layout();
    window.addEventListener("resize", relayout);
    window.addEventListener("orientationchange", () => {
      relayout();
      window.setTimeout(relayout, 250);
    });
    window.visualViewport?.addEventListener("resize", relayout);
    this.els.stage.addEventListener("pointerdown", (e) => this.onPointerDown(e));
    this.els.work.addEventListener("click", (e) => {
      const target = e.target.closest("[data-role]");
      if (!target) return;
      if (target.dataset.role === "ring") this.ringUp();
      if (target.dataset.role === "item") this.scanItem(target.dataset.uid);
      if (target.dataset.role === "box") {
        this.selectedBox = target.dataset.uid;
        this.renderStation();
      }
      if (target.dataset.role === "slot" && this.selectedBox) {
        this.tryPlaceBox(this.selectedBox, target.dataset.id);
      }
    });
    this.els.work.addEventListener("pointerdown", (e) => {
      const target = e.target.closest("[data-role='mop']");
      if (!target) return;
      const mess = this.state.messes.find((entry) => entry.id === target.dataset.id);
      if (!mess) return;
      const rect = this.localRect(this.els.scene);
      const map = this.coverMap();
      const fake = {
        clientX: rect.left + map.ox + mess.x * map.dw,
        clientY: rect.top + map.oy + mess.y * map.dh,
        local: true,
      };
      this.beginScrub(fake);
    });
    window.addEventListener("pointermove", (e) => this.onPointerMove(e));
    window.addEventListener("pointerup", (e) => this.onPointerUp(e));
    window.addEventListener("pointercancel", (e) => this.onPointerUp(e));
  }

  applyMuteUi(muted = this.audio.muted) {
    this.els.mute.setAttribute("aria-pressed", muted ? "true" : "false");
    this.els.mute.textContent = muted ? "Muted" : "Sound";
  }

  showTitle() {
    this.state.screen = "title";
    this.state.playing = false;
    this.els.title.classList.remove("hidden");
    this.els.game.classList.add("hidden");
    this.els.end.classList.add("hidden");
  }

  tryMobileFullscreen() {
    const mobile = window.matchMedia("(pointer: coarse)").matches || Math.min(window.innerWidth, window.innerHeight) <= 520;
    if (!mobile) return;
    const root = document.documentElement;
    const enter = async () => {
      try {
        if (!document.fullscreenElement && root.requestFullscreen) await root.requestFullscreen();
      } catch {
        // Play continues in the rotated landscape layout.
      }
      try {
        await screen.orientation?.lock?.("landscape");
      } catch {
        // Rotation lock is optional; the CSS rotation covers locked phones.
      }
    };
    enter();
  }

  async clockIn(forceEndless) {
    this.tryMobileFullscreen();
    const chosen = document.querySelector('input[name="scare-frequency"]:checked');
    this.state = this.freshState();
    this.state.scareFrequency = chosen ? chosen.value : "normal";
    localStorage.setItem("nsm-scare", this.state.scareFrequency);
    this.state.endless = forceEndless || this.els.endlessToggle.checked;
    this.state.playing = true;
    this.state.screen = "game";
    this.state.scareCooldown = this.state.scareFrequency === "intense" ? rand(6, 11) : rand(12, 20);
    this.scheduleNextScare();
    this.seedShift();
    await this.audio.unlock();
    this.els.title.classList.add("hidden");
    this.els.end.classList.add("hidden");
    this.els.game.classList.remove("hidden");
    this.ensureStore();
    this.store.setImages(this.images);
    this.store.resetSpawn();
    this.savedPose = this.store.getPose();
    this.enterRoam();
    requestAnimationFrame(() => this.layout());
    this.lastTs = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame((ts) => this.tick(ts));
    this.scheduleFlicker();
  }

  seedShift() {
    this.spawnCustomer();
    this.spawnRestockWave(true);
    this.spawnMess();
  }

  tick(ts) {
    if (!this.state.playing) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    if (this.state.scareActive) {
      this.drawFx();
      this.applyStoreLighting();
      this.renderRoam();
      this.raf = requestAnimationFrame((next) => this.tick(next));
      return;
    }
    if (this.state.scarePending) {
      this.state.elapsed += dt;
      this.updateScareSequence();
      this.updateHud();
      this.applyStoreLighting();
      this.renderRoam();
      this.drawFx();
      this.raf = requestAnimationFrame((next) => this.tick(next));
      return;
    }
    this.update(dt);
    this.raf = requestAnimationFrame((next) => this.tick(next));
  }

  update(dt) {
    const s = this.state;
    if (s.scareActive) {
      this.drawFx();
      this.renderRoam();
      return;
    }

    s.elapsed += dt;
    s.scareCooldown = Math.max(0, s.scareCooldown - dt);
    s.nextCustomerIn -= dt;
    s.nextMessIn -= dt;
    s.nextRestockIn -= dt;
    s.ratingTick += dt;

    if (!s.customer && s.nextCustomerIn <= 0) this.spawnCustomer();
    if (s.customer) s.customer.wait += dt;
    if (s.messes.length < 3 && s.nextMessIn <= 0) this.spawnMess();
    if (this.emptySlots().length < 2 && s.nextRestockIn <= 0) this.spawnRestockWave(false);

    if (s.ratingTick >= 1) {
      s.ratingTick = 0;
      this.updateRating();
    }

    if (s.elapsed >= SHIFT_SECONDS && !s.endless) {
      this.endShift();
      return;
    }

    s.nextScareIn -= dt;
    if (s.elapsed > 7 && s.nextScareIn <= 0) this.beginScareSequence("timer");
    this.updateHud();
    this.updateRoam(dt);
    this.drawFx();
  }

  updateRating() {
    const s = this.state;
    let pending = this.pendingCount();
    if (s.customer && s.customer.wait > 22) s.rating -= 1.4;
    if (this.emptySlots().length >= 4) s.rating -= 0.8;
    if (s.messes.length >= 2) s.rating -= 0.7;
    if (pending === 0) s.rating += 0.6;
    s.rating = clamp(s.rating, 0, 100);
  }

  pendingCount() {
    return (this.state.customer ? 1 : 0) + this.emptySlots().length + this.state.messes.length;
  }

  emptySlots() {
    return this.state.slots.filter((slot) => !slot.filled);
  }

  updateHud() {
    const s = this.state;
    this.els.clock.textContent = formatClock(s.elapsed, s.endless);
    this.els.pay.textContent = money(s.pay);
    this.els.rating.textContent = String(Math.round(s.rating));
    const pending = this.pendingCount();
    this.els.pending.textContent = `${pending} task${pending === 1 ? "" : "s"}`;
    this.setBadge("checkout", s.customer ? 1 : 0);
    this.setBadge("aisle", this.emptySlots().length);
    this.setBadge("cleanup", s.messes.length);
  }

  setBadge(station, count) {
    const badge = document.querySelector(`[data-badge="${station}"]`);
    if (!badge) return;
    badge.hidden = count <= 0;
    badge.textContent = String(count);
  }

  switchStation(station, fromPlayer) {
    this.enterStation(station, fromPlayer);
  }

  ensureStore() {
    if (this.store) return;
    this.store = new StoreWorld(this.els.storeCanvas, this.images);
  }

  enterRoam() {
    this.mode = "roam";
    this.state.mode = "roam";
    document.documentElement.classList.add("roaming");
    document.documentElement.classList.remove("station-mode");
    document.documentElement.classList.toggle(
      "touch-game",
      isShortGame() || Math.min(window.innerWidth, window.innerHeight) <= 520 || gameViewport().width < 1000,
    );
    this.els.scene.classList.add("hidden");
    this.els.stationBar.classList.add("hidden");
    this.els.roamUi.classList.remove("hidden");
    this.els.storeCanvas.classList.remove("hidden");
    this.els.banner.hidden = true;
    if (this.savedPose && this.store) this.store.setPose(this.savedPose);
    this.syncStockDock();
    this.layout();
  }

  enterStation(station, fromPlayer) {
    if (!this.state.playing || this.state.scareActive || this.state.scarePending) return;
    if (this.mode === "roam" && this.store) this.savedPose = this.store.getPose();
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.mouseLook = false;
    this.lookLast = null;
    const changed = this.state.station !== station || this.mode !== "station";
    this.mode = "station";
    this.state.mode = "station";
    this.state.station = station;
    document.documentElement.classList.remove("roaming");
    document.documentElement.classList.add("station-mode");
    this.els.scene.classList.remove("hidden");
    this.els.stationBar.classList.remove("hidden");
    this.els.roamUi.classList.add("hidden");
    this.els.banner.hidden = false;
    this.els.bg.src = ASSETS[station];
    this.els.bg.alt = `${station} station`;
    this.selectedItem = null;
    this.selectedBox = null;
    this.renderStation();
    if (fromPlayer && changed) {
      const sinceFlicker = this.state.elapsed - this.state.lastFlickerAt;
      if (sinceFlicker < 2.4) this.tryScare("switch");
    }
  }

  exitStation() {
    if (!this.state.playing || this.mode !== "station") return;
    if (this.state.scareActive || this.state.scarePending) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.enterRoam();
  }

  tryInteract() {
    if (!this.state.playing || this.mode !== "roam" || !this.store) return;
    if (this.state.scareActive || this.state.scarePending) return;
    const station = this.store.nearestStation();
    if (station) this.enterStation(station.id, true);
  }

  bindRoamControls() {
    const stick = this.els.stick;
    const look = this.els.lookZone;
    const canvas = this.els.storeCanvas;

    const startStick = (event) => {
      if (this.mode !== "roam") return;
      event.preventDefault();
      this.stickPointer = event.pointerId;
      stick.setPointerCapture?.(event.pointerId);
      this.updateStick(event);
    };
    stick.addEventListener("pointerdown", startStick);
    stick.addEventListener("pointermove", (event) => {
      if (this.stickPointer !== event.pointerId) return;
      this.updateStick(event);
    });
    const endStick = (event) => {
      if (this.stickPointer !== event.pointerId) return;
      this.stickPointer = null;
      this.stickVec = { x: 0, y: 0 };
      this.els.knob.style.transform = "translate(0px, 0px)";
    };
    stick.addEventListener("pointerup", endStick);
    stick.addEventListener("pointercancel", endStick);

    const startLook = (event) => {
      if (this.mode !== "roam") return;
      if (event.target.closest("#interact-btn, #mute-btn, .hud")) return;
      event.preventDefault();
      this.lookPointer = event.pointerId;
      this.lookLast = this.toAppPoint(event.clientX, event.clientY);
      look.setPointerCapture?.(event.pointerId);
    };
    look.addEventListener("pointerdown", startLook);
    look.addEventListener("pointermove", (event) => {
      if (this.lookPointer !== event.pointerId || !this.store) return;
      const point = this.toAppPoint(event.clientX, event.clientY);
      this.store.look(point.x - this.lookLast.x, point.y - this.lookLast.y);
      this.lookLast = point;
    });
    const endLook = (event) => {
      if (this.lookPointer !== event.pointerId) return;
      this.lookPointer = null;
      this.lookLast = null;
    };
    look.addEventListener("pointerup", endLook);
    look.addEventListener("pointercancel", endLook);

    canvas.addEventListener("pointerdown", (event) => {
      if (this.mode !== "roam") return;
      if (document.documentElement.classList.contains("touch-game")) {
        return;
      }
      this.mouseLook = true;
      this.lookLast = this.toAppPoint(event.clientX, event.clientY);
      canvas.requestPointerLock?.();
    });
    window.addEventListener("pointermove", (event) => {
      if (this.mode !== "roam" || !this.store) return;
      if (document.pointerLockElement === canvas) {
        this.store.look(event.movementX || 0, event.movementY || 0);
        return;
      }
      if (!this.mouseLook || this.lookPointer != null) return;
      const point = this.toAppPoint(event.clientX, event.clientY);
      if (!this.lookLast) {
        this.lookLast = point;
        return;
      }
      this.store.look(point.x - this.lookLast.x, point.y - this.lookLast.y);
      this.lookLast = point;
    });
    window.addEventListener("pointerup", () => {
      this.mouseLook = false;
      if (!document.pointerLockElement) this.lookLast = null;
    });
  }

  updateStick(event) {
    const rect = this.localRect(this.els.stick);
    const point = this.toAppPoint(event.clientX, event.clientY);
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = point.x - cx;
    let dy = point.y - cy;
    const max = rect.width * 0.36;
    const mag = Math.hypot(dx, dy) || 1;
    if (mag > max) {
      dx = (dx / mag) * max;
      dy = (dy / mag) * max;
    }
    this.stickVec = { x: dx / max, y: dy / max };
    this.els.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  readMoveAxes() {
    let strafe = this.stickVec.x;
    let forward = -this.stickVec.y;
    if (this.keys.has("a") || this.keys.has("ArrowLeft")) strafe -= 1;
    if (this.keys.has("d") || this.keys.has("ArrowRight")) strafe += 1;
    if (this.keys.has("w") || this.keys.has("ArrowUp")) forward += 1;
    if (this.keys.has("s") || this.keys.has("ArrowDown")) forward -= 1;
    const pad = navigator.getGamepads?.()[0];
    if (pad) {
      const lx = Math.abs(pad.axes[0] || 0) > 0.18 ? pad.axes[0] : 0;
      const ly = Math.abs(pad.axes[1] || 0) > 0.18 ? pad.axes[1] : 0;
      strafe += lx;
      forward -= ly;
      const rx = Math.abs(pad.axes[2] || 0) > 0.18 ? pad.axes[2] : 0;
      const ry = Math.abs(pad.axes[3] || 0) > 0.18 ? pad.axes[3] : 0;
      if (this.store && (rx || ry)) this.store.lookStick(rx, ry, this.frameDt || 0.016);
      const a = Boolean(pad.buttons[0]?.pressed);
      const b = Boolean(pad.buttons[1]?.pressed);
      if (a && !this.gamepadPrev.a) this.tryInteract();
      if (b && !this.gamepadPrev.b) this.exitStation();
      this.gamepadPrev = { a, b };
    }
    return { strafe, forward };
  }

  updateRoam(dt) {
    if (!this.store || this.mode !== "roam" || this.state.screen !== "game") return;
    if (this.state.scareActive || this.state.scarePending) {
      this.renderRoam();
      return;
    }
    this.frameDt = dt;
    const axes = this.readMoveAxes();
    const traveled = this.store.move(axes.strafe, axes.forward, dt);
    if (traveled > 0) {
      this.stepDistance += traveled;
      if (this.stepDistance > 0.72) {
        this.stepDistance = 0;
        this.audio.footstep(Math.hypot(axes.strafe, axes.forward));
      }
    }
    this.store.syncChores({
      customer: this.state.customer,
      emptySlots: this.emptySlots().length,
      messes: this.state.messes.length,
    });
    this.store.update(dt);
    this.applyStoreLighting();
    this.renderRoam();
    this.updateRoamUi();
  }

  applyStoreLighting() {
    if (!this.store) return;
    const now = performance.now();
    let flicker = 0;
    let dim = 0;
    if (this.state.scarePending && this.state.scarePlan?.phase === "flicker") {
      flicker = this.state.scarePlan.blinkOn ? 0.25 + this.state.scarePlan.blinkLevel * 0.5 : 0.12;
    } else if (now < this.state.dimUntil) dim = 0.55;
    else if (now < this.state.flickerUntil) flicker = 0.35 + Math.random() * 0.4;
    this.store.setLighting({ blackout: this.state.blackout, flicker, dim });
  }

  renderRoam() {
    if (!this.store || this.mode !== "roam") return;
    this.store.render();
  }

  updateRoamUi() {
    if (this.mode !== "roam" || !this.store) return;
    const checkout = this.state.customer ? 1 : 0;
    const stock = this.emptySlots().length;
    const clean = this.state.messes.length;
    this.els.choreSummary.innerHTML = `
      <span class="chore-chip${checkout ? " active" : ""}">Checkout ${checkout}</span>
      <span class="chore-chip${stock ? " active" : ""}">Stock ${stock}</span>
      <span class="chore-chip${clean ? " active" : ""}">Clean ${clean}</span>
    `;
    const near = this.store.nearestStation();
    this.els.prompt.classList.toggle("hidden", !near);
    this.els.interactBtn.classList.toggle("hidden", !near);
    this.els.prompt.textContent = near ? near.label : "";
    if (near) this.els.interactBtn.textContent = "Interact";

    const width = this.els.stage.clientWidth || 1;
    const height = this.els.stage.clientHeight || 1;
    const markers = [];
    if (checkout) markers.push({ ...this.store.stationList().find((s) => s.id === "checkout"), text: "CHECKOUT" });
    if (stock) markers.push({ ...this.store.stationList().find((s) => s.id === "aisle"), text: "STOCK" });
    if (clean) markers.push({ ...this.store.stationList().find((s) => s.id === "cleanup"), text: "CLEAN" });
    this.els.markers.innerHTML = markers
      .map((marker) => {
        const p = this.store.project(marker.x, 2.35, marker.z, width, height);
        if (!p.visible) return "";
        return `<div class="objective-marker" style="left:${p.x}px;top:${p.y}px">${marker.text}</div>`;
      })
      .join("");
  }

  toAppPoint(clientX, clientY) {
    if (!gameViewport().rotated) return { x: clientX, y: clientY };
    return { x: clientY, y: window.innerWidth - clientX };
  }

  localRect(el) {
    const app = document.getElementById("app");
    let x = 0;
    let y = 0;
    let node = el;
    while (node && node !== app) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return {
      left: x,
      top: y,
      width: el.offsetWidth,
      height: el.offsetHeight,
      right: x + el.offsetWidth,
      bottom: y + el.offsetHeight,
    };
  }

  scenePoint(event) {
    const point = event.local ? { x: event.clientX, y: event.clientY } : this.toAppPoint(event.clientX, event.clientY);
    const rect = this.localRect(this.els.scene);
    return { x: point.x - rect.left, y: point.y - rect.top, rect, point };
  }

  coverMap() {
    const scene = this.els.scene;
    const cw = scene.clientWidth || 1;
    const ch = scene.clientHeight || 1;
    if (this.state.station === "aisle" && isShortGame()) {
      const scale = cw / IMG_W;
      const dw = IMG_W * scale;
      const dh = IMG_H * scale;
      // Keep the top-row caps and the bottom shelf lip inside the short scene.
      const frameTop = 134 / IMG_H;
      const frameBot = 566 / IMG_H;
      const frameH = (frameBot - frameTop) * dh;
      let oy;
      if (ch >= frameH) oy = (ch - frameH) / 2 - frameTop * dh;
      else oy = -frameTop * dh;
      return {
        scale,
        ox: (cw - dw) / 2,
        oy,
        dw,
        dh,
        cw,
        ch,
      };
    }
    const scale = Math.max(cw / IMG_W, ch / IMG_H);
    const dw = IMG_W * scale;
    const dh = IMG_H * scale;
    let posX = 0.5;
    let posY = 0.5;
    if (this.state.station === "checkout") {
      posX = 0.62;
      posY = 0.7;
    } else if (this.state.station === "cleanup") {
      posX = 0.5;
      posY = isShortGame() ? 0.94 : 0.72;
    } else {
      posX = 0.5;
      posY = 0.56;
    }
    return {
      scale,
      ox: (cw - dw) * posX,
      oy: (ch - dh) * posY,
      dw,
      dh,
      cw,
      ch,
    };
  }

  syncStockDock() {
    const dock = this.mode === "station" && this.state.station === "aisle" && isShortGame() && this.state.screen === "game";
    this.els.stage.classList.toggle("stocking-dock", dock);
    document.documentElement.classList.toggle("stocking-compact", dock);
    const hud = document.querySelector(".hud");
    if (dock) {
      if (hud && this.els.banner.parentElement !== hud) hud.insertBefore(this.els.banner, this.els.mute);
    } else if (this.els.banner.parentElement !== this.els.scene) {
      this.els.scene.appendChild(this.els.banner);
    }
  }

  visibleNormRect() {
    const map = this.coverMap();
    return {
      x0: clamp(-map.ox / map.dw, 0, 1),
      y0: clamp(-map.oy / map.dh, 0, 1),
      x1: clamp((map.cw - map.ox) / map.dw, 0, 1),
      y1: clamp((map.ch - map.oy) / map.dh, 0, 1),
    };
  }

  place(el, nx, ny, nw, nh) {
    const map = this.coverMap();
    el.style.left = `${map.ox + nx * map.dw}px`;
    el.style.top = `${map.oy + ny * map.dh}px`;
    if (nw != null) el.style.width = `${nw * map.dw}px`;
    if (nh != null) el.style.height = `${nh * map.dh}px`;
  }

  layout() {
    applyGameOrientation();
    this.syncStockDock();
    if (this.store) {
      const width = this.els.stage.clientWidth || 1;
      const height = this.els.stage.clientHeight || 1;
      this.store.resize(width, height);
    }
    if (this.state.screen === "game" && this.mode === "station") this.renderStation();
    if (this.state.screen === "game" && this.mode === "roam") this.renderRoam();
    this.resizeCanvas();
  }

  resizeCanvas() {
    const canvas = this.els.canvas;
    const width = (this.mode === "station" ? this.els.scene.clientWidth : this.els.stage.clientWidth) || 1;
    const height = (this.mode === "station" ? this.els.scene.clientHeight : this.els.stage.clientHeight) || 1;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  renderStation() {
    if (this.mode !== "station") {
      this.updateHud();
      this.store?.syncChores({
        customer: this.state.customer,
        emptySlots: this.emptySlots().length,
        messes: this.state.messes.length,
      });
      return;
    }
    this.syncStockDock();
    this.els.layer.innerHTML = "";
    this.els.work.innerHTML = "";
    this.els.stage.querySelectorAll(".crate-tray").forEach((tray) => tray.remove());
    this.mopEl = null;
    this.resizeCanvas();
    const map = this.coverMap();
    this.els.bg.style.objectFit = "fill";
    this.els.bg.style.inset = "auto";
    this.els.bg.style.left = `${map.ox}px`;
    this.els.bg.style.top = `${map.oy}px`;
    this.els.bg.style.width = `${map.dw}px`;
    this.els.bg.style.height = `${map.dh}px`;

    if (this.state.station === "checkout") this.renderCheckout(map);
    if (this.state.station === "aisle") this.renderAisle(map);
    if (this.state.station === "cleanup") this.renderCleanup(map);
    this.updateHud();
  }

  renderCheckout() {
    const customer = this.state.customer;
    this.els.banner.textContent = customer
      ? `${customer.name} · ${customer.items.length} items · ${money(customer.total)}`
      : "Waiting on the next customer…";

    const scanner = document.createElement("div");
    scanner.className = "scanner-zone";
    scanner.dataset.role = "scanner";
    scanner.innerHTML = `<div class="laser-beam"></div>`;
    this.place(scanner, SCANNER.x, SCANNER.y, SCANNER.w, SCANNER.h);
    this.els.layer.appendChild(scanner);

    const screen = document.createElement("div");
    screen.className = "register-screen";
    screen.textContent = money(customer ? customer.scannedTotal : 0);
    this.place(screen, 0.848, 0.326, 0.102, 0.068);
    this.els.layer.appendChild(screen);

    const register = document.createElement("button");
    register.className = "register-hit";
    register.dataset.role = "register";
    register.setAttribute("aria-label", "Ring up customer");
    this.place(register, 0.73, 0.4, 0.25, 0.32);
    this.els.layer.appendChild(register);

    const ring = document.createElement("button");
    ring.className = `ring-btn${customer && customer.items.every((item) => item.scanned) ? " ready" : ""}`;
    ring.dataset.role = "ring";
    ring.type = "button";
    ring.textContent = "RING UP";
    const map = this.coverMap();
    ring.style.left = `${Math.min(map.cw - 124, map.ox + 0.74 * map.dw)}px`;
    ring.style.top = `${Math.min(map.ch - 52, map.oy + 0.78 * map.dh)}px`;
    this.els.layer.appendChild(ring);

    if (customer) {
      customer.items.forEach((item, index) => {
        const el = document.createElement("div");
        el.className = `grocery-item item-${item.id}${item.scanned ? " scanned" : ""}${
          this.selectedItem === item.uid ? " selected" : ""
        }`;
        el.dataset.role = "item";
        el.dataset.uid = item.uid;
        el.innerHTML = foodMarkup(item.id);
        el.setAttribute("aria-label", item.name);
        const count = customer.items.length;
        const sceneRect = this.localRect(this.els.scene);
        const scannerRect = this.localRect(scanner);
        const cols = Math.min(count, 7);
        const rows = Math.ceil(count / cols);
        const left = 10;
        const right = Math.max(left + 72, scannerRect.left - sceneRect.left - 12);
        const top = Math.max(8, sceneRect.height - 118);
        const bottom = sceneRect.height - 6;
        const gapX = 6;
        const gapY = 6;
        const cellW = (right - left - gapX * Math.max(0, cols - 1)) / cols;
        const cellH = (bottom - top - gapY * Math.max(0, rows - 1)) / Math.max(1, rows);
        const itemH = Math.max(48, Math.min(78, cellH));
        const itemW = Math.max(44, Math.min(cellW, itemH * 1.15));
        const col = index % cols;
        const row = Math.floor(index / cols);
        const rowWidth = cols * itemW + Math.max(0, cols - 1) * gapX;
        const x = left + Math.max(0, (right - left - rowWidth) / 2) + col * (itemW + gapX);
        const blockH = rows * itemH + Math.max(0, rows - 1) * gapY;
        const y = Math.max(top, bottom - blockH) + row * (itemH + gapY);
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.width = `${itemW}px`;
        el.style.height = `${itemH}px`;
        this.els.layer.appendChild(el);
      });
    }

    const remaining = customer ? customer.items.filter((item) => !item.scanned) : [];
    this.els.work.innerHTML = `
      <p>${customer ? `Scan ${remaining.length} remaining for ${customer.name}. Tap an item to send it across the laser.` : "No customer at the belt."}</p>
      <div class="work-row">
        ${(customer?.items || [])
          .map(
            (item) =>
              `<button class="work-chip item-${item.id}${item.scanned ? " done" : ""}" data-role="item" data-uid="${item.uid}" type="button" ${
                item.scanned ? "disabled" : ""
              }>${item.name}<small>${money(item.price)}</small></button>`,
          )
          .join("")}
      </div>
      <button class="primary-btn" data-role="ring" type="button">RING UP</button>
    `;
  }

  renderAisle() {
    const empty = this.emptySlots().length;
    this.els.banner.textContent = empty
      ? `${empty} empty slot${empty === 1 ? "" : "s"} on the shelf`
      : "Shelves look full. For now.";
    this.els.banner.hidden = false;

    this.state.slots.forEach((slot) => {
      const el = document.createElement("div");
      el.className = `shelf-slot${slot.filled ? " filled" : ""}`;
      el.dataset.role = "slot";
      el.dataset.id = slot.id;
      el.innerHTML = slot.filled ? foodMarkup(STOCK_BY_COLOR[slot.color].id) : "";
      if (slot.filled) this.place(el, slot.fillX, slot.fillY, slot.fillW, slot.fillH);
      else this.place(el, slot.x, slot.y, slot.w, slot.h);
      this.els.layer.appendChild(el);
    });

    const tray = document.createElement("div");
    tray.className = "crate-tray";
    tray.dataset.role = "crate";
    this.state.crate.forEach((box) => {
      const el = document.createElement("div");
      el.className = `stock-box box-${box.color}${this.selectedBox === box.uid ? " selected" : ""}`;
      el.dataset.role = "box";
      el.dataset.uid = box.uid;
      el.innerHTML = foodMarkup(STOCK_BY_COLOR[box.color].id);
      el.setAttribute("aria-label", STOCK_BY_COLOR[box.color].name);
      tray.appendChild(el);
    });
    if (isShortGame()) this.els.stage.appendChild(tray);
    else this.els.layer.appendChild(tray);

    this.els.work.innerHTML = `
      <p>Place each grocery in the matching gap. ${empty} left. Tap an item, then a gap.</p>
      <div class="work-row">
        ${this.state.crate
          .map(
            (box) =>
              `<button class="work-chip box-${box.color}${this.selectedBox === box.uid ? " selected" : ""}" data-role="box" data-uid="${box.uid}" type="button">${STOCK_BY_COLOR[box.color].name}</button>`,
          )
          .join("")}
      </div>
      <div class="work-row">
        ${this.emptySlots()
          .map(
            (slot) =>
              `<button class="work-chip slot-chip" data-role="slot" data-id="${slot.id}" type="button">${STOCK_BY_COLOR[slot.color].name} gap</button>`,
          )
          .join("")}
      </div>
    `;
  }

  renderCleanup() {
    this.els.banner.textContent = this.state.messes.length
      ? `${this.state.messes.length} mess${this.state.messes.length === 1 ? "" : "es"} on the floor`
      : "Floor is clear.";

    this.state.messes.forEach((mess) => {
      const el = document.createElement("div");
      el.className = `mess mess-${mess.type}`;
      el.dataset.role = "mess";
      el.dataset.id = mess.id;
      const size = 0.2 + mess.radius;
      this.place(el, mess.x, mess.y, size, size * 0.7);
      el.innerHTML = spillMarkup(mess);
      el.style.transform = "translate(-50%, -50%)";
      this.els.layer.appendChild(el);
    });

    this.mopEl = document.createElement("div");
    this.mopEl.className = "mop-rig";
    this.mopEl.hidden = true;
    this.mopEl.innerHTML = `<img src="${ASSETS.mopHands}" alt="" draggable="false" />`;
    this.els.layer.appendChild(this.mopEl);
    this.restMop();

    this.els.work.innerHTML =
      (this.state.messes
        .map(
          (mess) =>
            `<p>${mess.label}: ${Math.round(mess.progress * 100)}%</p>
             <button class="primary-btn mop-hold" data-role="mop" data-id="${mess.id}" type="button">Hold to mop</button>`,
        )
        .join("") || "<p>Nothing to mop.</p>");
  }

  spawnCustomer() {
    const count = 3 + Math.floor(Math.random() * 3);
    const items = Array.from({ length: count }, (_, i) => {
      const product = pick(PRODUCTS);
      return { ...product, uid: `item-${Date.now()}-${i}`, scanned: false };
    });
    this.state.customer = {
      name: pick(CUSTOMERS),
      items,
      wait: 0,
      scannedTotal: 0,
      total: items.reduce((sum, item) => sum + item.price, 0),
    };
    this.state.nextCustomerIn = rand(10, 16);
    this.audio.doorbell();
    if (this.state.station === "checkout") this.renderStation();
    this.tryScare("customer");
  }

  spawnRestockWave(initial) {
    const openIds = new Set(this.emptySlots().map((slot) => slot.id));
    const filledIds = new Set(this.state.slots.filter((slot) => slot.filled).map((slot) => slot.id));
    const candidates = SLOT_CATALOG.filter((slot) => !openIds.has(slot.id));
    const want = Math.min(candidates.length, initial ? 4 : 3 + Math.floor(Math.random() * 2));
    const chosen = [];
    const pool = [...candidates];
    while (chosen.length < want && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }
    chosen.forEach((slot) => {
      const existing = this.state.slots.find((entry) => entry.id === slot.id);
      if (existing) existing.filled = false;
      else this.state.slots.push({ ...slot, filled: false });
      this.state.crate.push({ uid: `box-${slot.id}-${Math.random().toString(16).slice(2)}`, color: slot.color });
    });
    void filledIds;
    this.state.nextRestockIn = rand(12, 18);
    if (this.state.station === "aisle") this.renderStation();
  }

  spawnMess() {
    const type = pick(MESS_TYPES);
    const short = isShortGame();
    this.state.messes.push({
      id: `mess-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type: type.id,
      label: type.label,
      x: rand(0.4, 0.6),
      y: rand(short ? 0.56 : 0.64, short ? 0.7 : 0.82),
      radius: rand(0.02, 0.05),
      progress: 0,
    });
    this.state.nextMessIn = rand(11, 17);
    if (this.state.station === "cleanup") this.renderStation();
  }

  onPointerDown(event) {
    if (!this.state.playing || this.state.scareActive || this.state.scarePending) return;
    if (this.mode !== "station") return;
    const target = event.target.closest("[data-role]");
    if (!target) {
      if (this.state.station === "cleanup") this.beginScrub(event);
      return;
    }
    const role = target.dataset.role;
    if (role === "item") {
      if (this.selectedItem === target.dataset.uid) {
        this.scanItem(target.dataset.uid);
        return;
      }
      this.selectedItem = target.dataset.uid;
      this.drag = { kind: "item", uid: target.dataset.uid, pointer: event.pointerId };
      target.classList.add("selected");
      this.makeGhost(target, event);
    } else if (role === "box") {
      this.selectedBox = target.dataset.uid;
      this.drag = { kind: "box", uid: target.dataset.uid, pointer: event.pointerId };
      this.makeGhost(target, event);
    } else if (role === "scanner") {
      this.tryScanSelected();
    } else if (role === "slot" && this.selectedBox) {
      this.tryPlaceBox(this.selectedBox, target.dataset.id);
    } else if (role === "ring" || role === "register") {
      this.ringUp();
    } else if (role === "mess" || this.state.station === "cleanup") {
      this.beginScrub(event);
    }
  }

  onPointerMove(event) {
    const local = this.toAppPoint(event.clientX, event.clientY);
    if (this.drag?.ghost) {
      this.drag.ghost.style.left = `${local.x}px`;
      this.drag.ghost.style.top = `${local.y}px`;
    }
    if (this.scrubbing) this.scrubAt({ clientX: local.x, clientY: local.y, local: true });
    if (this.mode === "station" && this.state.station === "cleanup" && this.mopEl) {
      this.placeMop(local.x, local.y, this.scrubbing);
    }
  }

  onPointerUp(event) {
    if (this.drag) {
      const drop = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-role]");
      if (this.drag.kind === "item") {
        if (drop && (drop.dataset.role === "scanner" || this.hitsScanner(event))) {
          this.scanItem(this.drag.uid);
        } else if (this.hitsScanner(event)) {
          this.scanItem(this.drag.uid);
        }
      }
      if (this.drag.kind === "box" && drop?.dataset.role === "slot") {
        this.tryPlaceBox(this.drag.uid, drop.dataset.id);
      }
      this.drag.ghost?.remove();
      this.drag = null;
    }
    this.scrubbing = false;
    this.lastScrub = null;
    window.clearInterval(this.holdScrub);
    this.holdScrub = 0;
    if (this.mopEl) this.mopEl.classList.remove("scrubbing");
  }

  makeGhost(source, event) {
    const ghost = source.cloneNode(true);
    ghost.classList.add("drag-ghost");
    const local = this.toAppPoint(event.clientX, event.clientY);
    ghost.style.left = `${local.x}px`;
    ghost.style.top = `${local.y}px`;
    document.getElementById("app").appendChild(ghost);
    this.drag.ghost = ghost;
  }

  hitsScanner(event) {
    const scanner = this.els.layer.querySelector(".scanner-zone");
    if (!scanner) return false;
    const point = this.toAppPoint(event.clientX, event.clientY);
    const rect = this.localRect(scanner);
    return (
      point.x >= rect.left - 12 &&
      point.x <= rect.right + 12 &&
      point.y >= rect.top - 12 &&
      point.y <= rect.bottom + 12
    );
  }

  tryScanSelected() {
    if (this.selectedItem) this.scanItem(this.selectedItem);
  }

  scanItem(uid) {
    const customer = this.state.customer;
    if (!customer) return;
    const item = customer.items.find((entry) => entry.uid === uid);
    if (!item || item.scanned) return;
    item.scanned = true;
    customer.scannedTotal += item.price;
    this.selectedItem = null;
    this.audio.scanBeep();
    const scanner = this.els.layer.querySelector(".scanner-zone");
    scanner?.classList.add("hot");
    setTimeout(() => scanner?.classList.remove("hot"), 160);
    this.renderStation();
    this.tryScare("scan");
  }

  ringUp() {
    const customer = this.state.customer;
    if (!customer || customer.items.some((item) => !item.scanned)) return;
    this.state.pay += 3.5 + customer.total * 0.15;
    this.state.customersServed += 1;
    this.state.rating = clamp(this.state.rating + 2, 0, 100);
    this.state.customer = null;
    this.state.nextCustomerIn = rand(2.4, 5);
    this.audio.chaChing();
    this.renderStation();
    this.tryScare("ring");
  }

  tryPlaceBox(uid, slotId) {
    const box = this.state.crate.find((entry) => entry.uid === uid);
    const slot = this.state.slots.find((entry) => entry.id === slotId);
    if (!box || !slot || slot.filled) return;
    if (box.color !== slot.color) return;
    slot.filled = true;
    this.state.crate = this.state.crate.filter((entry) => entry.uid !== uid);
    this.state.slotsFilled += 1;
    this.state.pay += 1.1;
    this.selectedBox = null;
    this.audio.restockThud();
    this.renderStation();
    this.tryScare("stock");
  }

  beginScrub(event) {
    const local = event.local ? { x: event.clientX, y: event.clientY } : this.toAppPoint(event.clientX, event.clientY);
    this.scrubbing = true;
    this.lastScrub = { x: local.x, y: local.y };
    if (this.mopEl) this.mopEl.classList.add("scrubbing");
    this.placeMop(local.x, local.y, true);
    this.scrubAt({ clientX: local.x, clientY: local.y, local: true });
    window.clearInterval(this.holdScrub);
    this.holdScrub = window.setInterval(() => {
      if (!this.scrubbing || !this.lastScrub) return;
      this.scrubAt({
        clientX: this.lastScrub.x,
        clientY: this.lastScrub.y,
        local: true,
      });
    }, 90);
  }

  scrubAt(event) {
    const scene = this.scenePoint(event);
    const map = this.coverMap();
    const nx = (scene.x - map.ox) / map.dw;
    const ny = (scene.y - map.oy) / map.dh;
    const dist = this.lastScrub
      ? Math.hypot(event.clientX - this.lastScrub.x, event.clientY - this.lastScrub.y)
      : 8;
    this.lastScrub = { x: event.clientX, y: event.clientY };

    let hit = false;
    this.state.messes.forEach((mess) => {
      const dx = nx - mess.x;
      const dy = ny - mess.y;
      if (Math.hypot(dx, dy) < 0.09 + mess.radius) {
        mess.progress = clamp(mess.progress + 0.02 + dist * 0.002, 0, 1);
        hit = true;
        const el = this.els.layer.querySelector(`[data-id="${mess.id}"]`);
        if (el) el.innerHTML = spillMarkup(mess);
      }
    });
    if (hit) {
      this.audio.mopSquish();
      this.spawnSuds(scene.x, scene.y);
      const finished = this.state.messes.filter((mess) => mess.progress >= 1);
      if (finished.length) {
        finished.forEach(() => {
          this.state.messesCleaned += 1;
          this.state.pay += 2.25;
        });
        this.state.messes = this.state.messes.filter((mess) => mess.progress < 1);
        this.tryScare("clean");
        this.renderStation();
      }
    }
  }

  spawnSuds(x, y) {
    this.suds = this.suds || [];
    for (let i = 0; i < 3; i += 1) {
      this.suds.push({
        x: x + rand(-10, 10),
        y: y + rand(-8, 8),
        r: rand(3, 8),
        life: 1,
      });
    }
  }

  drawFx() {
    const canvas = this.els.canvas;
    const ctx = canvas.getContext("2d");
    const rect = {
      width: (this.mode === "station" ? this.els.scene.clientWidth : this.els.stage.clientWidth) || 1,
      height: (this.mode === "station" ? this.els.scene.clientHeight : this.els.stage.clientHeight) || 1,
    };
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (this.state.station === "checkout") {
      ctx.strokeStyle = "rgba(190, 220, 240, 0.18)";
      ctx.lineWidth = 1;
      const t = performance.now() / 180;
      for (let i = 0; i < 28; i += 1) {
        const x = ((i * 47 + t * 18) % (rect.width + 20)) - 10;
        const y = ((i * 73 + t * 90) % (rect.height + 30)) - 10;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2, y + 12);
        ctx.stroke();
      }
    }
    this.suds = (this.suds || []).filter((sud) => sud.life > 0);
    this.suds.forEach((sud) => {
      sud.life -= 0.04;
      sud.y -= 0.3;
      ctx.beginPath();
      ctx.fillStyle = `rgba(230, 240, 245, ${sud.life * 0.7})`;
      ctx.arc(sud.x, sud.y, sud.r, 0, Math.PI * 2);
      ctx.fill();
    });

    const now = performance.now();
    if (this.state.blackout) this.els.veil.style.opacity = "1";
    else if (this.state.scarePending && this.state.scarePlan?.phase === "flicker") {
      this.els.veil.style.opacity = this.state.scarePlan.blinkOn ? String(this.state.scarePlan.blinkLevel) : "0.04";
    } else if (now < this.state.dimUntil) this.els.veil.style.opacity = "0.48";
    else if (now < this.state.flickerUntil) this.els.veil.style.opacity = String(rand(0.08, 0.35));
    else this.els.veil.style.opacity = "0";
  }

  scheduleFlicker() {
    const wait = rand(2200, 6800);
    window.setTimeout(() => {
      if (!this.state.playing) return;
      if (!this.state.scareActive && !this.state.scarePending) this.doFlicker();
      this.scheduleFlicker();
    }, wait);
  }

  doFlicker() {
    this.state.lastFlickerAt = this.state.elapsed;
    this.audio.setTension("flicker");
    if (Math.random() < 0.24) {
      const dur = rand(400, 1200);
      this.state.dimUntil = performance.now() + dur;
      this.audio.electricPop();
      window.setTimeout(() => {
        if (!this.state.scarePending && !this.state.scareActive) this.audio.setTension("calm");
      }, dur + 40);
    } else {
      const dur = rand(80, 220);
      this.state.flickerUntil = performance.now() + dur;
      this.audio.flickerBuzz();
      window.setTimeout(() => {
        if (!this.state.scarePending && !this.state.scareActive) this.audio.setTension("calm");
      }, dur + 40);
    }
  }

  scareChance() {
    return this.state.scareFrequency === "intense" ? 0.58 : 0.34;
  }

  scheduleNextScare() {
    const intense = this.state.scareFrequency === "intense";
    this.state.nextScareIn = intense ? rand(7, 17) : rand(13, 32);
  }

  tryScare(reason) {
    if (!this.state.playing || this.state.scareActive || this.state.scarePending) return;
    if (this.state.scareCooldown > 0) return;
    if (this.state.elapsed < 7) return;
    if (Math.random() > this.scareChance()) return;
    this.beginScareSequence(reason);
  }

  beginScareSequence(reason) {
    const s = this.state;
    if (!s.playing || s.scareActive || s.scarePending) return;
    const flickerMs = rand(420, 1180);
    const blackout = Math.random() < 0.5;
    s.scarePending = true;
    s.blackout = false;
    s.scareHold = false;
    s.scarePlan = {
      reason,
      phase: "flicker",
      flickerUntil: performance.now() + flickerMs,
      blackout,
      blackoutMs: blackout ? rand(260, 860) : 0,
      blackoutUntil: 0,
      nextBlink: 0,
      blinkOn: true,
      blinkLevel: rand(0.28, 0.78),
    };
    s.scareCooldown = s.scareFrequency === "intense" ? rand(8, 16) : rand(16, 34);
    this.hideMop();
    this.audio.setTension("flicker");
    this.audio.flickerBuzz();
  }

  updateScareSequence() {
    const plan = this.state.scarePlan;
    if (!plan) return;
    const now = performance.now();
    if (plan.phase === "flicker") {
      if (now >= plan.nextBlink) {
        plan.blinkOn = !plan.blinkOn;
        plan.blinkLevel = rand(0.22, 0.82);
        plan.nextBlink = now + rand(36, 150);
        if (plan.blinkOn && Math.random() < 0.55) this.audio.flickerBuzz();
      }
      if (now >= plan.flickerUntil) {
        if (plan.blackout) {
          plan.phase = "blackout";
          plan.blackoutUntil = now + plan.blackoutMs;
          this.state.blackout = true;
          this.els.banner.hidden = true;
          this.hideMop();
          this.audio.setTension("blackout");
          this.audio.electricPop();
        } else {
          this.revealCreature();
        }
      }
      return;
    }
    if (plan.phase === "blackout" && now >= plan.blackoutUntil) {
      this.state.blackout = false;
      this.revealCreature();
    }
  }

  revealCreature() {
    const s = this.state;
    s.scarePending = false;
    s.scarePlan = null;
    s.blackout = false;
    s.scareActive = true;
    s.scares += 1;
    this.els.veil.style.opacity = "0";
    this.els.banner.hidden = true;
    this.hideMop();
    const scareStation = this.mode === "roam" ? this.nearestScareStation() : s.station;
    this.els.scareImg.src = SCARE_FOR[scareStation] || SCARE_FOR.aisle;
    this.els.scareImg.style.objectFit = "cover";
    this.els.scareImg.style.objectPosition = "center 42%";
    this.els.scare.hidden = false;
    this.els.scare.classList.add("active");
    this.els.scene.classList.add("shaking");
    this.els.storeCanvas.classList.add("shaking");
    this.audio.scareStinger();
    const hold = rand(980, 1380);
    const token = ++this.scareToken;
    window.clearTimeout(this.scareEndTimer);
    this.scareEndTimer = window.setTimeout(() => {
      if (token !== this.scareToken) return;
      if (this.state.scareHold) return;
      this.endScare();
    }, hold);
  }

  clearScareTimer() {
    this.scareToken += 1;
    window.clearTimeout(this.scareEndTimer);
    this.scareEndTimer = 0;
  }

  endScare() {
    const s = this.state;
    this.clearScareTimer();
    this.els.scare.classList.remove("active");
    this.els.scare.hidden = true;
    this.els.scene.classList.remove("shaking");
    this.els.storeCanvas.classList.remove("shaking");
    this.els.banner.hidden = this.mode !== "station";
    s.scareActive = false;
    s.scarePending = false;
    s.scarePlan = null;
    s.blackout = false;
    s.scareHold = false;
    this.audio.setTension("calm");
    this.audio.heartbeat(2.4);
    this.doFlicker();
    this.scheduleNextScare();
    if (this.mode === "station") this.renderStation();
    else {
      this.applyStoreLighting();
      this.renderRoam();
    }
  }

  nearestScareStation() {
    if (!this.store) return "aisle";
    let best = "aisle";
    let bestD = Infinity;
    for (const station of this.store.stationList()) {
      const d = Math.hypot(this.store.pose.x - station.x, this.store.pose.z - station.z);
      if (d < bestD) {
        bestD = d;
        best = station.id;
      }
    }
    return best;
  }

  hideMop() {
    if (!this.mopEl) return;
    this.mopEl.hidden = true;
    this.mopEl.classList.remove("scrubbing");
  }

  mopMetrics(sceneY, sceneHeight) {
    const short = isShortGame();
    const anchorY = 0.05;
    const desired = short ? 210 : 320;
    const reach = (sceneHeight - sceneY + 48) / (1 - anchorY);
    const height = Math.max(desired, reach);
    const img = this.images.mopHands;
    const aspect = img ? img.naturalWidth / img.naturalHeight : 0.99;
    return { width: height * aspect, height, anchorX: 0.48, anchorY };
  }

  placeMop(clientX, clientY, scrubbing) {
    if (!this.mopEl || this.state.station !== "cleanup") return;
    if (this.state.scareActive || this.state.scarePending || this.state.blackout) {
      this.hideMop();
      return;
    }
    const rect = this.localRect(this.els.scene);
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const { width, height, anchorX, anchorY } = this.mopMetrics(y, rect.height);
    const sway = scrubbing ? Math.sin(performance.now() / 68) * (height < 180 ? 6 : 12) : 0;
    const top = y - height * anchorY;
    const fadeEnd = clamp((rect.height - top + 2) / height, 0.42, 1);
    const fadeStart = Math.max(0.28, fadeEnd - 0.28);
    const mask = `linear-gradient(to bottom, #000 0%, #000 ${fadeStart * 100}%, rgba(0,0,0,0.45) ${(fadeStart + fadeEnd) * 50}%, transparent ${fadeEnd * 100}%)`;
    const img = this.mopEl.querySelector("img");
    this.mopEl.hidden = false;
    this.mopEl.classList.toggle("scrubbing", Boolean(scrubbing));
    this.mopEl.style.width = `${width}px`;
    this.mopEl.style.height = `${height}px`;
    this.mopEl.style.left = `${x + sway - width * anchorX}px`;
    this.mopEl.style.top = `${top}px`;
    if (img) {
      img.style.webkitMaskImage = mask;
      img.style.maskImage = mask;
    }
  }

  restMop() {
    if (!this.mopEl || this.state.station !== "cleanup") return;
    if (this.state.scareActive || this.state.scarePending || this.state.blackout) {
      this.hideMop();
      return;
    }
    const rect = this.localRect(this.els.scene);
    const mess = this.state.messes[0];
    const map = this.coverMap();
    const x = mess ? rect.left + map.ox + mess.x * map.dw : rect.left + rect.width * 0.52;
    const y = mess ? rect.top + map.oy + mess.y * map.dh : rect.top + rect.height * 0.62;
    this.placeMop(x, y, false);
  }

  endShift() {
    this.state.playing = false;
    this.state.screen = "end";
    cancelAnimationFrame(this.raf);
    this.els.game.classList.add("hidden");
    document.documentElement.classList.remove("roaming", "station-mode");
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.els.end.classList.remove("hidden");
    document.getElementById("end-pay").textContent = money(this.state.pay);
    document.getElementById("end-rating").textContent = String(Math.round(this.state.rating));
    document.getElementById("end-customers").textContent = String(this.state.customersServed);
    document.getElementById("end-stocked").textContent = String(this.state.slotsFilled);
    document.getElementById("end-messes").textContent = String(this.state.messesCleaned);
    document.getElementById("end-scares").textContent = String(this.state.scares);
    document.getElementById("end-copy").textContent =
      this.state.rating >= 80
        ? "The manager almost smiled. The parking lot is still raining."
        : "You kept the store standing. The lights are still arguing with themselves.";
  }

  exposeDebug() {
    window.NightShiftMarket = {
      getState: () => ({
        ...this.state,
        emptySlots: this.emptySlots().length,
        pending: this.pendingCount(),
        assets: { ...ASSETS },
      }),
      switchStation: (station) => this.enterStation(station, false),
      enterRoam: () => this.enterRoam(),
      exitStation: () => this.exitStation(),
      tryInteract: () => this.tryInteract(),
      roamState: () => ({
        mode: this.mode,
        pose: this.store?.getPose() || null,
        near: this.store?.nearestStation() || null,
        canvas: this.store?.sampleCanvas() || null,
      }),
      setPose: (pose) => {
        this.store?.setPose(pose);
        this.savedPose = this.store?.getPose() || null;
        this.renderRoam();
      },
      walkToward: (stationId, steps = 360) => {
        const station = this.store?.stationList().find((entry) => entry.id === stationId);
        if (!station || !this.store) return null;
        const goals = [...(station.path || []), [station.x, station.z]];
        let goalIndex = 0;
        for (let i = 0; i < steps && goalIndex < goals.length; i += 1) {
          const pose = this.store.getPose();
          const [gx, gz] = goals[goalIndex];
          const dx = gx - pose.x;
          const dz = gz - pose.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.22) {
            goalIndex += 1;
            continue;
          }
          this.store.setPose({
            ...pose,
            yaw: Math.atan2(dx, -dz),
            pitch: -0.04,
          });
          this.store.move(0, 1, 0.05);
        }
        this.store.faceStation(stationId);
        this.savedPose = this.store.getPose();
        this.renderRoam();
        this.updateRoamUi();
        return { pose: this.store.getPose(), near: this.store.nearestStation() };
      },
      forceScare: () => this.revealCreature(),
      holdScare: () => {
        this.revealCreature();
        this.state.scareHold = true;
      },
      holdFlicker: () => {
        this.state.scarePending = true;
        this.state.scarePlan = {
          phase: "flicker",
          blinkOn: true,
          blinkLevel: 0.62,
          flickerUntil: performance.now() + 60000,
          blackout: false,
          nextBlink: performance.now() + 60000,
        };
        this.audio.setTension("flicker");
        this.hideMop();
        this.applyStoreLighting();
        this.renderRoam();
        this.drawFx();
      },
      holdBlackout: () => {
        this.state.scarePending = true;
        this.state.blackout = true;
        this.state.scarePlan = { phase: "blackout", blackoutUntil: performance.now() + 60000 };
        this.els.banner.hidden = true;
        this.audio.setTension("blackout");
        this.hideMop();
        this.applyStoreLighting();
        this.renderRoam();
        this.drawFx();
      },
      releaseHold: () => {
        this.clearScareTimer();
        this.state.scareHold = false;
        this.state.scarePending = false;
        this.state.scarePlan = null;
        this.state.blackout = false;
        this.state.scareActive = false;
        this.els.scare.hidden = true;
        this.els.scare.classList.remove("active");
        this.els.banner.hidden = this.mode !== "station";
        this.audio.setTension("calm");
        if (this.mode === "station") this.renderStation();
        else {
          this.applyStoreLighting();
          this.renderRoam();
        }
      },
      showFoodLineup: () => {
        this.state.customer = {
          name: "Rin",
          items: PRODUCTS.map((product, index) => ({
            ...product,
            uid: `lineup-${index}`,
            scanned: false,
          })),
          wait: 0,
          scannedTotal: 0,
          total: PRODUCTS.reduce((sum, product) => sum + product.price, 0),
        };
        this.enterStation("checkout", false);
      },
      showStockLineup: () => {
        this.state.crate = ["blue", "yellow", "red", "green"].map((color, index) => ({
          uid: `stock-${index}`,
          color,
        }));
        this.enterStation("aisle", false);
      },
      previewScrub: () => {
        this.enterStation("cleanup", false);
        const mess = this.state.messes[0];
        if (!mess) return;
        mess.progress = 0.45;
        this.renderStation();
        const rect = this.localRect(this.els.scene);
        const map = this.coverMap();
        this.scrubbing = true;
        this.placeMop(rect.left + map.ox + mess.x * map.dw, rect.top + map.oy + mess.y * map.dh, true);
      },
      audioState: () => this.audio.debugState(),
      pauseScares: () => {
        this.state.nextScareIn = 9999;
        this.state.scareCooldown = 9999;
      },
      scanNext: () => {
        const item = this.state.customer?.items.find((entry) => !entry.scanned);
        if (item) this.scanItem(item.uid);
      },
      ringUp: () => this.ringUp(),
      fillNextSlot: () => {
        const slot = this.emptySlots()[0];
        const box = this.state.crate.find((entry) => entry.color === slot?.color);
        if (slot && box) this.tryPlaceBox(box.uid, slot.id);
      },
      cleanFirstMess: () => {
        if (this.state.messes[0]) {
          this.state.messes[0].progress = 1;
          this.state.messesCleaned += 1;
          this.state.pay += 2.25;
          this.state.messes.shift();
          this.renderStation();
        }
      },
      imagesLoaded: () => Object.keys(this.images).length === 14,
    };
  }
}
