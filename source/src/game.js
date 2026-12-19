import { StoreAudio } from "./audio.js";

const ASSET_ROOT = new URL("assets/", document.baseURI).href;

const ASSETS = {
  checkout: `${ASSET_ROOT}station_checkout.png`,
  aisle: `${ASSET_ROOT}station_aisle.png`,
  cleanup: `${ASSET_ROOT}station_cleanup.png`,
  scareCheckout: `${ASSET_ROOT}scare_checkout.png`,
  scareAisle: `${ASSET_ROOT}scare_aisle.png`,
  scareCleanup: `${ASSET_ROOT}scare_cleanup.png`,
};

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
];

const CUSTOMERS = ["Rin", "Omar", "June", "Pax", "Nell", "Ivo", "Sable", "Theo"];

const SLOT_CATALOG = [
  {
    id: "r2a",
    x: 616 / 1280,
    y: 256 / 720,
    w: 37 / 1280,
    h: 70 / 720,
    color: "blue",
    fillX: 616 / 1280,
    fillY: 256 / 720,
    fillW: 37 / 1280,
    fillH: 70 / 720,
  },
  {
    id: "r2b",
    x: 995 / 1280,
    y: 256 / 720,
    w: 70 / 1280,
    h: 70 / 720,
    color: "yellow",
    fillX: 996 / 1280,
    fillY: 257 / 720,
    fillW: 52 / 1280,
    fillH: 70 / 720,
  },
  {
    id: "r3a",
    x: 402 / 1280,
    y: 368 / 720,
    w: 40 / 1280,
    h: 72 / 720,
    color: "yellow",
    fillX: 401 / 1280,
    fillY: 368 / 720,
    fillW: 42 / 1280,
    fillH: 72 / 720,
  },
  {
    id: "r3a2",
    x: 444 / 1280,
    y: 368 / 720,
    w: 40 / 1280,
    h: 72 / 720,
    color: "blue",
    fillX: 443 / 1280,
    fillY: 368 / 720,
    fillW: 42 / 1280,
    fillH: 72 / 720,
  },
  {
    id: "r3b",
    x: 977 / 1280,
    y: 368 / 720,
    w: 32 / 1280,
    h: 72 / 720,
    color: "red",
    fillX: 977 / 1280,
    fillY: 368 / 720,
    fillW: 32 / 1280,
    fillH: 72 / 720,
  },
  {
    id: "r4a",
    x: 881 / 1280,
    y: 480 / 720,
    w: 43 / 1280,
    h: 76 / 720,
    color: "blue",
    fillX: 880 / 1280,
    fillY: 480 / 720,
    fillW: 44 / 1280,
    fillH: 76 / 720,
  },
  {
    id: "r4a2",
    x: 926 / 1280,
    y: 480 / 720,
    w: 42 / 1280,
    h: 76 / 720,
    color: "green",
    fillX: 925 / 1280,
    fillY: 480 / 720,
    fillW: 44 / 1280,
    fillH: 76 / 720,
  },
];

const SCANNER_GLASS = [
  [707 / 1280, 451 / 720],
  [845 / 1280, 446 / 720],
  [845 / 1280, 497 / 720],
  [754 / 1280, 501 / 720],
];
const SCANNER = {
  x: 692 / 1280,
  y: 432 / 720,
  w: 168 / 1280,
  h: 76 / 720,
};

const GROCERY_SVG = {
  milk: `<svg viewBox="0 0 72 92" aria-hidden="true">
    <polygon points="20,18 46,12 58,22 32,28" fill="#e7f1f8"/>
    <polygon points="46,12 62,22 62,80 46,86" fill="#9bb4c8"/>
    <polygon points="12,26 46,20 46,86 12,90" fill="#f8fbfe"/>
    <polygon points="16,8 42,4 46,12 20,18" fill="#f3f8fc"/>
    <polygon points="42,4 54,12 46,12" fill="#d5e3ee"/>
    <polygon points="18,38 42,34 42,60 18,64" fill="#2f74c0"/>
    <polygon points="22,44 38,42 38,50 22,52" fill="#f4f8fc"/>
    <polygon points="20,68 40,65 40,78 20,80" fill="#d7e6f4"/>
    <polygon points="12,26 18,24 18,88 12,90" fill="#e4eef6"/>
  </svg>`,
  cereal: `<svg viewBox="0 0 72 92" aria-hidden="true">
    <polygon points="16,14 48,8 60,18 28,24" fill="#f6d36a"/>
    <polygon points="48,8 64,18 64,82 48,88" fill="#b07818"/>
    <polygon points="8,22 48,16 48,88 8,92" fill="#e09a22"/>
    <polygon points="14,32 42,28 42,56 14,60" fill="#f8e7b0"/>
    <polygon points="18,38 38,36 38,50 18,52" fill="#d4542c"/>
    <polygon points="16,66 42,63 42,80 16,83" fill="#c9841d"/>
    <polygon points="8,22 14,20 14,90 8,92" fill="#f0b43a"/>
  </svg>`,
  soup: `<svg viewBox="0 0 72 92" aria-hidden="true">
    <ellipse cx="36" cy="22" rx="22" ry="10" fill="#d5dde4"/>
    <ellipse cx="36" cy="20" rx="16" ry="6" fill="#f7f9fb"/>
    <path d="M14 22 v44 c0 11 10 18 22 18 s22-7 22-18 v-44" fill="#c93a30"/>
    <path d="M50 24 v42 c0 8-6 14-14 16 v-62 c7 1 14 2 14 4z" fill="#8d221c"/>
    <path d="M14 22 c0 6 10 11 22 11 s22-5 22-11" fill="#e25548"/>
    <rect x="20" y="38" width="32" height="24" rx="2" fill="#f4e4b4"/>
    <rect x="24" y="44" width="24" height="4" fill="#c93a30"/>
    <rect x="26" y="52" width="20" height="3" fill="#c93a30"/>
    <ellipse cx="36" cy="68" rx="22" ry="8" fill="#a82e26"/>
    <ellipse cx="36" cy="70" rx="18" ry="5" fill="#8d221c"/>
  </svg>`,
  bread: `<svg viewBox="0 0 72 92" aria-hidden="true">
    <polygon points="10,34 48,26 64,36 26,44" fill="#f0d09a"/>
    <polygon points="48,26 66,36 66,78 48,84" fill="#c4893d"/>
    <polygon points="8,42 48,34 48,84 8,88" fill="#e2b56a"/>
    <polygon points="12,30 50,22 48,26 10,34" fill="#f6e0b4"/>
    <path d="M16 50 h26 M16 60 h26 M16 70 h26" stroke="#c4893d" stroke-width="2"/>
    <polygon points="14,46 40,42 40,50 14,54" fill="#f3d7a0"/>
    <polygon points="8,42 14,40 14,86 8,88" fill="#efc888"/>
    <polygon points="50,70 64,64 66,78 52,82" fill="#a56c2c"/>
  </svg>`,
  jam: `<svg viewBox="0 0 72 92" aria-hidden="true">
    <rect x="24" y="10" width="24" height="10" rx="2" fill="#d8c27a"/>
    <rect x="26" y="18" width="20" height="8" fill="#c4b06a"/>
    <path d="M18 28 h36 v38 c0 10-8 14-18 14 s-18-4-18-14z" fill="#8d3d78"/>
    <path d="M46 30 h8 v36 c0 8-4 12-10 13 v-49z" fill="#5a214c"/>
    <rect x="24" y="44" width="24" height="16" rx="2" fill="#f0d7ea"/>
  </svg>`,
};

const CARTON_COLORS = {
  red: { front: "#c4473c", top: "#e06a5c", side: "#8d2b24", edge: "#f08a7c" },
  yellow: { front: "#d4b04a", top: "#ecd27a", side: "#a07d24", edge: "#f3dc96" },
  blue: { front: "#4d78b8", top: "#7aa0d4", side: "#2d4f86", edge: "#9bb8e0" },
  green: { front: "#5a9a4c", top: "#86c274", side: "#2f6a32", edge: "#a4d492" },
};

function cartonMarkup(color) {
  const paint = CARTON_COLORS[color] || CARTON_COLORS.blue;
  return `<svg class="carton box-${color}" viewBox="0 0 64 80" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="10,18 44,7 58,17 24,28" fill="${paint.top}"/>
    <polygon points="44,7 60,17 60,72 44,80" fill="${paint.side}"/>
    <polygon points="4,26 44,18 44,80 4,80" fill="${paint.front}"/>
    <polygon points="4,26 11,24 11,80 4,80" fill="${paint.edge}"/>
    <polygon points="44,18 60,17 60,28 44,30" fill="${paint.side}" opacity="0.55"/>
    <rect x="15" y="38" width="20" height="16" rx="1" fill="#f4f0e6"/>
    <rect x="17" y="42" width="16" height="3" fill="${paint.front}" opacity="0.35"/>
  </svg>`;
}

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
    this.aislePan = null;
    this.panDrag = null;
  }

  freshState() {
    return {
      screen: "boot",
      station: "checkout",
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
      lastFlickerAt: -99,
      scareActive: false,
      heartbeatUntil: 0,
      dimUntil: 0,
      flickerUntil: 0,
      ratingTick: 0,
    };
  }

  async boot() {
    document.documentElement.style.setProperty("--title-art", `url("${ASSETS.checkout}")`);
    await this.preload();
    this.bindUi();
    this.applyMuteUi();
    this.els.boot.classList.add("hidden");
    this.showTitle();
    this.exposeDebug();
  }

  preload() {
    const entries = Object.entries(ASSETS);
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

    document.querySelectorAll(".station-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.switchStation(btn.dataset.station, true));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "1") this.switchStation("checkout", true);
      if (event.key === "2") this.switchStation("aisle", true);
      if (event.key === "3") this.switchStation("cleanup", true);
      if (event.key === "m" || event.key === "M") {
        const muted = this.audio.toggleMute();
        this.applyMuteUi(muted);
      }
    });

    window.addEventListener("resize", () => this.layout());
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
      const rect = this.els.scene.getBoundingClientRect();
      const map = this.coverMap();
      const fake = {
        clientX: rect.left + map.ox + mess.x * map.dw,
        clientY: rect.top + map.oy + mess.y * map.dh,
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

  async clockIn(forceEndless) {
    const chosen = document.querySelector('input[name="scare-frequency"]:checked');
    this.state = this.freshState();
    this.state.scareFrequency = chosen ? chosen.value : "normal";
    localStorage.setItem("nsm-scare", this.state.scareFrequency);
    this.state.endless = forceEndless || this.els.endlessToggle.checked;
    this.state.playing = true;
    this.state.screen = "game";
    this.state.scareCooldown = this.state.scareFrequency === "intense" ? rand(6, 11) : rand(12, 20);
    this.seedShift();
    await this.audio.unlock();
    this.els.title.classList.add("hidden");
    this.els.end.classList.add("hidden");
    this.els.game.classList.remove("hidden");
    this.switchStation("checkout", false);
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
    this.update(dt);
    this.raf = requestAnimationFrame((next) => this.tick(next));
  }

  update(dt) {
    const s = this.state;
    if (s.scareActive) {
      this.drawFx();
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

    this.maybeIdleScare();
    this.updateHud();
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
    if (!this.state.playing || this.state.scareActive) return;
    const changed = this.state.station !== station;
    this.state.station = station;
    document.querySelectorAll(".station-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.station === station);
    });
    this.els.bg.src = ASSETS[station];
    this.els.bg.alt = `${station} station`;
    this.selectedItem = null;
    this.selectedBox = null;
    this.aislePan = null;
    this.renderStation();
    if (fromPlayer && changed) {
      const sinceFlicker = this.state.elapsed - this.state.lastFlickerAt;
      if (sinceFlicker < 2.4) this.tryScare("switch");
    }
  }

  coverMap() {
    const scene = this.els.scene;
    const cw = scene.clientWidth || 1;
    const ch = scene.clientHeight || 1;
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    const scale = Math.max(cw / IMG_W, ch / IMG_H);
    const dw = IMG_W * scale;
    const dh = IMG_H * scale;
    let posX = 0.5;
    let posY = 0.5;
    const visW = cw / dw;
    if (this.state.station === "checkout") {
      posX = portrait ? this.posForCenter(0.58, visW) : 0.62;
      posY = portrait ? 0.78 : 0.7;
    } else if (this.state.station === "cleanup") {
      posX = 0.5;
      posY = portrait ? 0.82 : 0.72;
    } else {
      posX = portrait ? 0.56 : 0.5;
      posY = portrait ? 0.5 : window.innerHeight <= 460 ? 0.64 : 0.56;
      if (portrait) {
        const open = this.emptySlots();
        if (open.length) {
          const left = Math.min(...open.map((slot) => slot.x));
          const right = Math.max(...open.map((slot) => slot.x + slot.w));
          posX = this.posForCenter((left + right) / 2, visW);
        }
      }
      if (this.aislePan != null && portrait) posX = this.aislePan;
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

  posForCenter(center, visW) {
    if (visW >= 0.999) return 0.5;
    return clamp((center - visW / 2) / (1 - visW), 0, 1);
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
    if (this.state.screen === "game") this.renderStation();
    this.resizeCanvas();
  }

  resizeCanvas() {
    const canvas = this.els.canvas;
    const rect = this.els.scene.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  renderStation() {
    this.els.layer.innerHTML = "";
    this.els.work.innerHTML = "";
    this.mopEl = null;
    this.resizeCanvas();
    const map = this.coverMap();
    this.els.bg.style.objectFit = "cover";
    const posX = map.cw === map.dw ? 50 : (map.ox / (map.cw - map.dw)) * 100;
    const posY = map.ch === map.dh ? 50 : (map.oy / (map.ch - map.dh)) * 100;
    this.els.bg.style.objectPosition = `${posX}% ${posY}%`;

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
    const glassPoints = SCANNER_GLASS.map(([gx, gy]) => {
      const px = ((gx - SCANNER.x) / SCANNER.w) * 100;
      const py = ((gy - SCANNER.y) / SCANNER.h) * 100;
      return `${px.toFixed(2)},${py.toFixed(2)}`;
    }).join(" ");
    scanner.innerHTML = `<svg class="scanner-outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="${glassPoints}" fill="rgba(255,48,48,0.08)" stroke="rgba(255,72,72,0.95)" stroke-width="2" vector-effect="non-scaling-stroke"/>
    </svg><div class="laser-beam"></div>`;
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
        el.innerHTML = GROCERY_SVG[item.id] || GROCERY_SVG.cereal;
        el.setAttribute("aria-label", item.name);
        const count = customer.items.length;
        const vis = this.visibleNormRect();
        const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
        const itemW = portrait ? 0.078 : 0.058;
        const itemH = portrait ? 0.112 : 0.112;
        const left = Math.max(vis.x0 + 0.02, 0.06);
        const right = Math.min(vis.x1 - itemW - 0.02, SCANNER.x - itemW - 0.02, 0.5);
        const cols = portrait ? Math.min(2, count) : Math.min(count, 5);
        const col = index % cols;
        const row = Math.floor(index / cols);
        const span = Math.max(itemW, right - left);
        const x = cols === 1 ? left : left + (col * span) / Math.max(1, cols - 1);
        const y = Math.min(0.78, Math.max(0.62, vis.y1 - 0.24)) + row * (portrait ? 0.1 : 0.09);
        this.place(el, x, y, itemW, itemH);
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
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    this.els.banner.textContent = empty
      ? `${empty} empty slot${empty === 1 ? "" : "s"} on the shelf${portrait ? " · swipe to look along the aisle" : ""}`
      : "Shelves look full. For now.";

    this.state.slots.forEach((slot) => {
      const el = document.createElement("div");
      el.className = `shelf-slot${slot.filled ? " filled" : ""}`;
      el.dataset.role = "slot";
      el.dataset.id = slot.id;
      el.innerHTML = slot.filled ? cartonMarkup(slot.color) : "";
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
      el.innerHTML = cartonMarkup(box.color);
      tray.appendChild(el);
    });
    this.els.layer.appendChild(tray);

    this.els.work.innerHTML = `
      <p>Match crate colors to the outlined gaps. ${empty} left. Tap a box, then a gap.</p>
      <div class="work-row">
        ${this.state.crate
          .map(
            (box) =>
              `<button class="work-chip box-${box.color}${this.selectedBox === box.uid ? " selected" : ""}" data-role="box" data-uid="${box.uid}" type="button">${box.color}</button>`,
          )
          .join("")}
      </div>
      <div class="work-row">
        ${this.emptySlots()
          .map(
            (slot) =>
              `<button class="work-chip slot-chip" data-role="slot" data-id="${slot.id}" type="button">${slot.color} gap</button>`,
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
    this.mopEl.className = "mop-cursor";
    this.mopEl.hidden = true;
    this.els.layer.appendChild(this.mopEl);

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
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    const want = Math.min(candidates.length, portrait ? 2 : initial ? 4 : 3 + Math.floor(Math.random() * 2));
    const chosen = [];
    const pool = [...candidates];
    if (portrait && pool.length > want) {
      pool.sort((a, b) => a.x - b.x);
      let best = pool.slice(0, want);
      let bestSpan = best[best.length - 1].x - best[0].x;
      for (let i = 1; i <= pool.length - want; i += 1) {
        const windowSlots = pool.slice(i, i + want);
        const span = windowSlots[windowSlots.length - 1].x - windowSlots[0].x;
        if (span < bestSpan) {
          best = windowSlots;
          bestSpan = span;
        }
      }
      chosen.push(...best);
    } else {
      while (chosen.length < want && pool.length) {
        const idx = Math.floor(Math.random() * pool.length);
        chosen.push(pool.splice(idx, 1)[0]);
      }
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
    this.state.messes.push({
      id: `mess-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type: type.id,
      label: type.label,
      x: rand(0.4, 0.6),
      y: rand(0.64, 0.82),
      radius: rand(0.02, 0.05),
      progress: 0,
    });
    this.state.nextMessIn = rand(11, 17);
    if (this.state.station === "cleanup") this.renderStation();
  }

  onPointerDown(event) {
    if (!this.state.playing || this.state.scareActive) return;
    const target = event.target.closest("[data-role]");
    if (!target) {
      if (this.state.station === "cleanup") this.beginScrub(event);
      else if (
        this.state.station === "aisle" &&
        window.matchMedia("(max-aspect-ratio: 1/1)").matches
      ) {
        const map = this.coverMap();
        const current = map.dw === map.cw ? 0.5 : map.ox / (map.cw - map.dw);
        this.aislePan = current;
        this.panDrag = { x: event.clientX, start: map };
      }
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
    if (this.panDrag) {
      const map = this.panDrag.start;
      const span = map.dw - map.cw;
      if (span > 0) {
        const next = clamp((this.aislePan ?? 0.56) - (event.clientX - this.panDrag.x) / span, 0.18, 0.88);
        this.aislePan = next;
        this.renderStation();
        this.panDrag.x = event.clientX;
        this.panDrag.start = this.coverMap();
      }
    }
    if (this.drag?.ghost) {
      this.drag.ghost.style.left = `${event.clientX}px`;
      this.drag.ghost.style.top = `${event.clientY}px`;
    }
    if (this.scrubbing) this.scrubAt(event);
    if (this.state.station === "cleanup" && this.mopEl) {
      const rect = this.els.scene.getBoundingClientRect();
      this.mopEl.hidden = false;
      this.mopEl.style.left = `${event.clientX - rect.left}px`;
      this.mopEl.style.top = `${event.clientY - rect.top}px`;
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
    this.panDrag = null;
    this.scrubbing = false;
    this.lastScrub = null;
    window.clearInterval(this.holdScrub);
    this.holdScrub = 0;
  }

  makeGhost(source, event) {
    const ghost = source.cloneNode(true);
    ghost.classList.add("drag-ghost");
    ghost.style.left = `${event.clientX}px`;
    ghost.style.top = `${event.clientY}px`;
    document.body.appendChild(ghost);
    this.drag.ghost = ghost;
  }

  hitsScanner(event) {
    const scanner = this.els.layer.querySelector(".scanner-zone");
    if (!scanner) return false;
    const rect = scanner.getBoundingClientRect();
    return (
      event.clientX >= rect.left - 12 &&
      event.clientX <= rect.right + 12 &&
      event.clientY >= rect.top - 12 &&
      event.clientY <= rect.bottom + 12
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
    this.scrubbing = true;
    this.lastScrub = { x: event.clientX, y: event.clientY };
    this.scrubAt(event);
    window.clearInterval(this.holdScrub);
    this.holdScrub = window.setInterval(() => {
      if (!this.scrubbing || !this.lastScrub) return;
      this.scrubAt({
        clientX: this.lastScrub.x,
        clientY: this.lastScrub.y,
      });
    }, 90);
  }

  scrubAt(event) {
    const rect = this.els.scene.getBoundingClientRect();
    const map = this.coverMap();
    const nx = (event.clientX - rect.left - map.ox) / map.dw;
    const ny = (event.clientY - rect.top - map.oy) / map.dh;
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
      this.spawnSuds(event.clientX - rect.left, event.clientY - rect.top);
      const finished = this.state.messes.filter((mess) => mess.progress >= 1);
      if (finished.length) {
        finished.forEach(() => {
          this.state.messesCleaned += 1;
          this.state.pay += 2.25;
        });
        this.state.messes = this.state.messes.filter((mess) => mess.progress < 1);
        this.tryScare("clean");
        this.renderStation();
      } else if (this.els.work && window.matchMedia("(max-aspect-ratio: 1/1)").matches) {
        this.els.work.innerHTML = this.state.messes
          .map((mess) => `<p>${mess.label}: ${Math.round(mess.progress * 100)}%</p>`)
          .join("");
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
    const rect = this.els.scene.getBoundingClientRect();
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
    if (now < this.state.dimUntil) this.els.veil.style.opacity = "0.62";
    else if (now < this.state.flickerUntil) this.els.veil.style.opacity = String(rand(0.08, 0.35));
    else this.els.veil.style.opacity = "0";
  }

  scheduleFlicker() {
    const wait = rand(2200, 6800);
    window.setTimeout(() => {
      if (!this.state.playing) return;
      if (!this.state.scareActive) this.doFlicker();
      this.scheduleFlicker();
    }, wait);
  }

  doFlicker() {
    this.state.lastFlickerAt = this.state.elapsed;
    if (Math.random() < 0.24) {
      const dur = rand(400, 1200);
      this.state.dimUntil = performance.now() + dur;
      this.audio.electricPop();
    } else {
      this.state.flickerUntil = performance.now() + rand(80, 220);
      this.audio.flickerBuzz();
    }
  }

  scareChance() {
    return this.state.scareFrequency === "intense" ? 0.58 : 0.34;
  }

  tryScare(reason) {
    if (!this.state.playing || this.state.scareActive) return;
    if (this.state.scareCooldown > 0) return;
    if (this.state.elapsed < 7) return;
    if (Math.random() > this.scareChance()) return;
    this.fireScare(reason);
  }

  maybeIdleScare() {
    if (this.state.scareCooldown > 0 || this.state.elapsed < 8) return;
    if (Math.random() < 0.00035) this.fireScare("idle");
  }

  fireScare() {
    const s = this.state;
    s.scareActive = true;
    s.scares += 1;
    s.scareCooldown = s.scareFrequency === "intense" ? rand(9, 18) : rand(18, 36);
    this.els.scareImg.src = SCARE_FOR[s.station];
    this.els.scareImg.style.objectFit = "cover";
    this.els.scareImg.style.objectPosition = "center center";
    this.els.scare.hidden = false;
    this.els.scare.classList.add("active");
    this.els.scene.classList.add("shaking");
    this.audio.scareStinger();
    const hold = rand(900, 1200);
    window.setTimeout(() => {
      if (this.state.scareHold) return;
      this.els.scare.classList.remove("active");
      this.els.scare.hidden = true;
      this.els.scene.classList.remove("shaking");
      s.scareActive = false;
      this.audio.heartbeat(2.4);
      this.doFlicker();
      this.renderStation();
    }, hold);
  }

  endShift() {
    this.state.playing = false;
    this.state.screen = "end";
    cancelAnimationFrame(this.raf);
    this.els.game.classList.add("hidden");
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
      switchStation: (station) => this.switchStation(station, false),
      forceScare: () => this.fireScare("debug"),
      holdScare: () => {
        this.fireScare("debug");
        this.state.scareHold = true;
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
      imagesLoaded: () => Object.keys(this.images).length === 6,
    };
  }
}
