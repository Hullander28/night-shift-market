import * as THREE from "three";

const EYE = 1.62;
const RADIUS = 0.34;
const SPEED = 3.35;
const LOOK_SENS = 0.0024;

const STATIONS = {
  checkout: {
    id: "checkout",
    x: 6.55,
    z: 6.85,
    lookX: 8.7,
    lookZ: 5.15,
    path: [
      [3.4, 7.1],
      [6.55, 6.85],
    ],
    label: "Interact: Run Checkout",
    marker: "CHECKOUT",
  },
  aisle: {
    id: "aisle",
    x: -5.15,
    z: 2.15,
    lookX: -4.35,
    lookZ: 1.15,
    path: [
      [-5.15, 4.0],
      [-5.15, 2.15],
    ],
    label: "Interact: Stock Shelves",
    marker: "STOCK",
  },
  cleanup: {
    id: "cleanup",
    x: -1.05,
    z: 1.55,
    lookX: -1.05,
    lookZ: 0.25,
    path: [
      [-1.05, 4.0],
      [-1.05, 1.55],
    ],
    label: "Interact: Mop Spill",
    marker: "CLEAN",
  },
};

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function canvasTexture(draw, w = 256, h = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeFloorTexture() {
  return canvasTexture((ctx, w, h) => {
    const tile = 32;
    for (let y = 0; y < h; y += tile) {
      for (let x = 0; x < w; x += tile) {
        const odd = ((x + y) / tile) % 2 === 0;
        ctx.fillStyle = odd ? "#c9c2b2" : "#b7b09f";
        ctx.fillRect(x, y, tile, tile);
        ctx.strokeStyle = "#8d8778";
        ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(x + 3, y + 3, 8, 3);
      }
    }
  }, 256, 256);
}

function makeWallTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#d7d1c3";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#cfc6b4";
    for (let y = 0; y < h; y += 18) ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = "#8f9a86";
    ctx.fillRect(0, h - 28, w, 28);
    ctx.fillStyle = "#6f7a68";
    ctx.fillRect(0, h - 30, w, 3);
  }, 256, 256);
}

function makeCeilingTexture() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#ece7dc";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#c9c2b4";
    for (let i = 0; i <= w; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
  }, 256, 256);
}

function makeSignTexture(text, bg = "#1d2a22", fg = "#d7ffb8") {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#9dff6a";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = fg;
    ctx.font = "bold 42px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 2);
  }, 256, 96);
}

function makeShelfTexture(images) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#2a3034";
    ctx.fillRect(0, 0, w, h);
    const foods = ["milk", "cereal", "soup", "bread", "jam", "bottle", "produce"]
      .map((id) => images?.[`food_${id}`])
      .filter(Boolean);
    const colors = ["#d9e6f2", "#e6c35a", "#c4473c", "#d8b48a", "#7a3d6a", "#3f7a4a", "#c94b3a"];
    const cols = 8;
    const rows = 4;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = c * cw + 4;
        const y = r * ch + 6;
        ctx.fillStyle = colors[(r * 3 + c) % colors.length];
        ctx.fillRect(x, y, cw - 8, ch - 12);
        const img = foods[(r + c) % Math.max(1, foods.length)];
        if (img) ctx.drawImage(img, x + 4, y + 2, cw - 16, ch - 16);
      }
    }
  }, 512, 256);
}

function makeRainTexture() {
  return canvasTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1a2c44");
    g.addColorStop(0.55, "#2a425c");
    g.addColorStop(1, "#3a5164");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#4a5d6c";
    ctx.fillRect(0, h * 0.66, w, h * 0.34);
    ctx.fillStyle = "#f0d48a";
    ctx.fillRect(w * 0.14, h * 0.46, 28, 16);
    ctx.fillRect(w * 0.62, h * 0.42, 22, 14);
    ctx.fillStyle = "rgba(240, 220, 160, 0.35)";
    ctx.fillRect(w * 0.12, h * 0.68, 36, 40);
    ctx.fillRect(w * 0.6, h * 0.66, 30, 36);
    ctx.fillStyle = "#e7f1fa";
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(230, 242, 255, 0.9)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 110; i += 1) {
      const x = (i * 37) % w;
      const y = (i * 53) % h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 20);
      ctx.stroke();
    }
  }, 256, 256);
}

export class StoreWorld {
  constructor(canvas, images = {}) {
    this.canvas = canvas;
    this.images = images;
    this.colliders = [];
    this.lights = [];
    this.tubes = [];
    this.pose = { x: 0.15, z: 7.55, yaw: 0, pitch: -0.04 };
    this.bob = 0;
    this.stepPhase = 0;
    this.moving = false;
    this.lightLevel = 1;
    this.blackout = false;
    this.flicker = 0;
    this.rainOffset = 0;
    this.customerVisible = false;
    this.stockVisible = false;
    this.cleanupVisible = false;
    this.clock = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x0b1014, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x1a2228, 14, 32);
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.08, 60);
    this.camera.rotation.order = "YXZ";

    this.build();
    this.applyPose();
  }

  addCollider(minX, maxX, minZ, maxZ) {
    this.colliders.push({ minX, maxX, minZ, maxZ });
  }

  mat(color, extras = {}) {
    return new THREE.MeshLambertMaterial({ color, ...extras });
  }

  box(w, h, d, color, x, y, z, extras = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), extras.material || this.mat(color, extras));
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    return mesh;
  }

  build() {
    const floorTex = makeFloorTexture();
    floorTex.repeat.set(12, 10);
    const wallTex = makeWallTexture();
    wallTex.repeat.set(4, 1.4);
    const ceilTex = makeCeilingTexture();
    ceilTex.repeat.set(10, 8);
    this.shelfTex = makeShelfTexture(this.images);
    this.shelfTex.repeat.set(7, 1);
    this.shelfMat = new THREE.MeshLambertMaterial({ map: this.shelfTex });
    this.rainTex = makeRainTexture();

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24.4, 20.4),
      new THREE.MeshLambertMaterial({ map: floorTex }),
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(24.4, 20.4),
      new THREE.MeshLambertMaterial({ map: ceilTex }),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 3.45;
    this.scene.add(ceiling);

    const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
    const wallH = 3.45;
    // Back, left, right walls.
    this.box(24.4, wallH, 0.28, 0xd7d1c3, 0, wallH / 2, -10.05, { material: wallMat });
    this.box(0.28, wallH, 20.4, 0xd7d1c3, -12.05, wallH / 2, 0, { material: wallMat });
    this.box(0.28, wallH, 20.4, 0xd7d1c3, 12.05, wallH / 2, 0, { material: wallMat });
    // Front wall with door gap.
    this.box(9.3, wallH, 0.28, 0xd7d1c3, -7.45, wallH / 2, 10.05, { material: wallMat });
    this.box(9.3, wallH, 0.28, 0xd7d1c3, 7.45, wallH / 2, 10.05, { material: wallMat });
    this.box(5.0, 0.7, 0.28, 0xd7d1c3, 0, 3.1, 10.05, { material: wallMat });

    this.addCollider(-12.3, 12.3, -10.3, -9.85);
    this.addCollider(-12.3, -11.85, -10.3, 10.3);
    this.addCollider(11.85, 12.3, -10.3, 10.3);
    this.addCollider(-12.3, -1.55, 9.85, 10.3);
    this.addCollider(1.55, 12.3, 9.85, 10.3);

    this.buildDoors();
    this.buildCoolers();
    this.buildAisles();
    this.buildCheckout();
    this.buildStations();
    this.buildSigns();
    this.buildLights();
  }

  buildDoors() {
    const rain = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 3.3),
      new THREE.MeshBasicMaterial({ map: this.rainTex }),
    );
    rain.position.set(0, 1.55, 10.55);
    rain.rotation.y = Math.PI;
    rain.renderOrder = -1;
    this.scene.add(rain);
    this.rainPlane = rain;

    const glass = new THREE.MeshBasicMaterial({
      color: 0xd7eef8,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });
    this.box(1.35, 2.5, 0.06, 0x9ec4d4, -0.72, 1.35, 9.92, { material: glass });
    this.box(1.35, 2.5, 0.06, 0x9ec4d4, 0.72, 1.35, 9.92, { material: glass });
    this.box(0.08, 2.55, 0.1, 0x8a9094, 0, 1.35, 9.92);
    this.box(2.9, 0.08, 0.1, 0x8a9094, 0, 2.58, 9.92);
    this.box(2.9, 0.08, 0.1, 0x8a9094, 0, 0.12, 9.92);
  }

  buildCoolers() {
    this.box(22.4, 2.7, 0.55, 0xc5d0d4, 0, 1.4, -9.5);
    for (let i = 0; i < 7; i += 1) {
      const x = -9.3 + i * 3.1;
      this.box(2.85, 2.45, 0.12, 0x8b979c, x, 1.32, -9.18);
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.45, 2.05),
        new THREE.MeshLambertMaterial({
          color: i % 2 ? 0x8fd4f2 : 0xb7e7fb,
          transparent: true,
          opacity: 0.72,
        }),
      );
      glass.position.set(x, 1.32, -9.1);
      this.scene.add(glass);
      this.box(0.06, 0.42, 0.06, 0xdfe6ea, x + 1.05, 1.32, -9.04);
      this.box(2.2, 0.05, 0.18, 0xe8f6ff, x, 0.7, -9.28);
      this.box(2.2, 0.05, 0.18, 0xe8f6ff, x, 1.35, -9.28);
      this.box(2.2, 0.05, 0.18, 0xe8f6ff, x, 2.0, -9.28);
      const itemColors = [0xd9e6f2, 0xe6c35a, 0xc4473c, 0x7dcea0];
      for (let k = 0; k < 4; k += 1) {
        this.box(0.28, 0.34, 0.16, itemColors[k], x - 0.75 + k * 0.5, 0.92, -9.22);
        this.box(0.28, 0.34, 0.16, itemColors[(k + 1) % 4], x - 0.75 + k * 0.5, 1.57, -9.22);
      }
    }
    this.addCollider(-11.4, 11.4, -9.9, -9.0);
  }

  addShelfGoods(cx, depth, z0, z1, shelfY, skipLeft = null) {
    const colors = [0xd9e6f2, 0xe6c35a, 0xc4473c, 0xd8b48a, 0x7a3d6a, 0x3f7a4a, 0xc94b3a, 0xf0e2b6];
    const count = Math.max(4, Math.floor((z1 - z0) / 0.42));
    for (let i = 0; i < count; i += 1) {
      const z = z0 + 0.28 + i * ((z1 - z0 - 0.5) / Math.max(1, count - 1));
      const color = colors[(i + Math.round(shelfY * 10)) % colors.length];
      const h = 0.22 + ((i * 3) % 4) * 0.04;
      const empty = skipLeft && z > skipLeft[0] && z < skipLeft[1];
      if (!empty) this.box(0.22, h, 0.24, color, cx - depth / 2 - 0.12, shelfY + 0.04 + h / 2, z);
      this.box(0.22, h, 0.24, colors[(i + 3) % colors.length], cx + depth / 2 + 0.12, shelfY + 0.04 + h / 2, z);
    }
  }

  addGondola(cx, z0, z1, depth = 1.18) {
    const len = z1 - z0;
    const cz = (z0 + z1) / 2;
    this.box(depth, 0.16, len, 0x6d6458, cx, 0.08, cz);
    this.box(0.08, 2.15, len, 0x8d8476, cx, 1.15, cz);
    for (let i = 0; i < 4; i += 1) {
      const y = 0.38 + i * 0.46;
      this.box(depth, 0.06, len, 0xcfc6b4, cx, y, cz);
      const left = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.08, 0.38), this.shelfMat);
      left.position.set(cx - depth / 2 + 0.03, y + 0.22, cz);
      left.rotation.y = -Math.PI / 2;
      this.scene.add(left);
      const right = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.08, 0.38), this.shelfMat);
      right.position.set(cx + depth / 2 - 0.03, y + 0.22, cz);
      right.rotation.y = Math.PI / 2;
      this.scene.add(right);
      this.addShelfGoods(cx, depth, z0, z1, y, cx === -3.15 ? [-0.2, 1.15] : null);
    }
    this.box(depth + 0.04, 0.1, len + 0.04, 0x5c564c, cx, 2.22, cz);
    this.addCollider(cx - depth / 2 - 0.04, cx + depth / 2 + 0.04, z0 - 0.04, z1 + 0.04);
  }

  buildAisles() {
    this.addGondola(-7.35, -7.7, 2.5);
    this.addGondola(-3.15, -7.7, 2.5);
    this.addGondola(1.05, -7.7, 2.5);
    this.addGondola(5.15, -7.7, 0.7);
    // End caps keep the aisle mouths readable.
    this.box(1.18, 1.8, 0.18, 0x7a7266, -7.35, 0.95, 2.58);
    this.box(1.18, 1.8, 0.18, 0x7a7266, -3.15, 0.95, 2.58);
    this.box(1.18, 1.8, 0.18, 0x7a7266, 1.05, 0.95, 2.58);
  }

  buildCheckout() {
    this.box(4.6, 0.92, 1.15, 0x6a5848, 8.15, 0.46, 4.55);
    this.box(4.7, 0.08, 1.25, 0x8a7460, 8.15, 0.94, 4.55);
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.05, 0.72),
      new THREE.MeshLambertMaterial({ color: 0x2a2e32 }),
    );
    belt.position.set(7.15, 0.98, 4.55);
    this.scene.add(belt);
    this.belt = belt;
    this.box(0.7, 0.55, 0.55, 0x2c3338, 9.85, 1.24, 4.45);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.26),
      new THREE.MeshBasicMaterial({ color: 0x9dff6a }),
    );
    screen.position.set(9.85, 1.32, 4.76);
    this.scene.add(screen);
    this.addCollider(5.75, 10.55, 3.9, 5.2);

    this.customer = new THREE.Group();
    const skin = this.mat(0xc4a484);
    const coat = this.mat(0x3d4c63);
    const pants = this.mat(0x2a3038);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.26), coat);
    body.position.y = 1.12;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skin);
    head.position.y = 1.58;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.16), pants);
    legL.position.set(-0.1, 0.35, 0);
    const legR = legL.clone();
    legR.position.x = 0.1;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), coat);
    armL.position.set(-0.28, 1.08, 0);
    const armR = armL.clone();
    armR.position.x = 0.28;
    this.customer.add(body, head, legL, legR, armL, armR);
    this.customer.position.set(8.85, 0, 5.72);
    this.customer.rotation.y = Math.PI;
    this.scene.add(this.customer);
  }

  buildStations() {
    // Empty stocking bay on the left face of the second gondola.
    this.stockBay = new THREE.Group();
    const gap = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.7),
      new THREE.MeshBasicMaterial({ color: 0x1a1e22 }),
    );
    gap.position.set(-3.72, 1.15, 0.45);
    gap.rotation.y = -Math.PI / 2;
    this.stockBay.add(gap);
    this.crate = new THREE.Group();
    const crateBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.38, 0.5), this.mat(0x8a6232));
    crateBox.position.y = 0.2;
    this.crate.add(crateBox);
    const milk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.16), this.mat(0xd9e6f2));
    milk.position.set(-0.16, 0.42, 0);
    const cereal = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.12), this.mat(0xe6c35a));
    cereal.position.set(0.08, 0.43, 0.04);
    this.crate.add(milk, cereal);
    this.crate.position.set(-4.35, 0, 1.7);
    this.crate.scale.set(1.45, 1.45, 1.45);
    this.stockBay.add(this.crate);
    this.scene.add(this.stockBay);

    this.spill = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 20),
      new THREE.MeshLambertMaterial({ color: 0x1a242c, transparent: true, opacity: 0.92 }),
    );
    this.spill.rotation.x = -Math.PI / 2;
    this.spill.position.set(-1.05, 0.03, 0.35);
    const spillShine = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 16),
      new THREE.MeshBasicMaterial({ color: 0x6f8794, transparent: true, opacity: 0.45 }),
    );
    spillShine.rotation.x = -Math.PI / 2;
    spillShine.position.set(-1.05, 0.035, 0.35);
    this.scene.add(spillShine);
    this.spillShine = spillShine;
    this.scene.add(this.spill);

    this.cone = new THREE.Group();
    const coneBody = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.78, 8), this.mat(0xf0c43a));
    coneBody.position.y = 0.44;
    const coneBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), this.mat(0x22262a));
    coneBase.position.y = 0.03;
    this.cone.add(coneBody, coneBase);
    this.cone.position.set(-0.45, 0, 0.85);
    this.scene.add(this.cone);
  }

  addSign(text, x, y, z, rotY = 0, w = 1.6) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, w * 0.38),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(text), transparent: false }),
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    this.scene.add(mesh);
    return mesh;
  }

  buildSigns() {
    this.addSign("AISLE 1", -5.25, 2.85, 2.85, 0, 1.5);
    this.addSign("AISLE 2", -1.05, 2.85, 2.85, 0, 1.5);
    this.addSign("AISLE 3", 3.1, 2.85, 2.85, 0, 1.5);
    this.addSign("CHECKOUT", 8.15, 2.55, 5.55, 0, 1.9);
    this.addSign("EXIT", 0, 2.95, 9.82, Math.PI, 1.3);
  }

  buildLights() {
    this.scene.fog = new THREE.Fog(0x1a2228, 18, 42);
    this.hemi = new THREE.HemisphereLight(0xf2f0e4, 0x6a6458, 0.95);
    this.scene.add(this.hemi);
    this.ambient = new THREE.AmbientLight(0xfff4dc, 0.46);
    this.scene.add(this.ambient);

    const spots = [
      [-7.3, 3.2, -4.5],
      [-3.1, 3.2, -4.5],
      [1.1, 3.2, -4.5],
      [-5.2, 3.2, 0.4],
      [-1.0, 3.2, 0.6],
      [3.2, 3.2, 0.2],
      [8.1, 3.2, 4.6],
      [0.0, 3.2, 7.4],
      [-8.5, 3.2, 6.2],
      [8.6, 3.2, -3.2],
    ];
    spots.forEach(([x, y, z], index) => {
      const tube = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.06, 0.16),
        new THREE.MeshBasicMaterial({ color: 0xf4ffe8 }),
      );
      tube.position.set(x, 3.32, z);
      this.scene.add(tube);
      this.tubes.push(tube);
      const light = new THREE.PointLight(0xf3f6e8, 1.85, 16, 1.35);
      light.position.set(x, y, z);
      this.scene.add(light);
      this.lights.push(light);
      void index;
    });
  }

  setImages(images) {
    this.images = images || {};
    const next = makeShelfTexture(this.images);
    this.shelfTex?.dispose?.();
    next.repeat.set(7, 1);
    this.shelfTex = next;
    if (this.shelfMat) this.shelfMat.map = next;
  }

  resize(width, height) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }

  setPose(pose) {
    this.pose.x = pose.x;
    this.pose.z = pose.z;
    this.pose.yaw = pose.yaw;
    this.pose.pitch = clamp(pose.pitch ?? this.pose.pitch, -1.15, 1.15);
    this.applyPose();
  }

  getPose() {
    return { ...this.pose };
  }

  resetSpawn() {
    this.setPose({ x: 0.15, z: 7.55, yaw: 0, pitch: -0.04 });
  }

  applyPose() {
    const bobY = this.moving ? Math.sin(this.bob) * 0.035 : 0;
    this.camera.position.set(this.pose.x, EYE + bobY, this.pose.z);
    this.camera.rotation.y = -this.pose.yaw;
    this.camera.rotation.x = this.pose.pitch;
    this.camera.rotation.z = this.moving ? Math.sin(this.bob) * 0.012 : 0;
  }

  resolve(x, z) {
    let px = x;
    let pz = z;
    for (let n = 0; n < 4; n += 1) {
      for (const box of this.colliders) {
        const cx = clamp(px, box.minX, box.maxX);
        const cz = clamp(pz, box.minZ, box.maxZ);
        let dx = px - cx;
        let dz = pz - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= RADIUS * RADIUS) continue;
        if (d2 < 1e-8) {
          const left = px - box.minX;
          const right = box.maxX - px;
          const near = pz - box.minZ;
          const far = box.maxZ - pz;
          const m = Math.min(left, right, near, far);
          if (m === left) px = box.minX - RADIUS;
          else if (m === right) px = box.maxX + RADIUS;
          else if (m === near) pz = box.minZ - RADIUS;
          else pz = box.maxZ + RADIUS;
        } else {
          const d = Math.sqrt(d2);
          const push = RADIUS - d;
          px += (dx / d) * push;
          pz += (dz / d) * push;
        }
      }
    }
    px = clamp(px, -11.55, 11.55);
    pz = clamp(pz, -9.55, 9.55);
    return { x: px, z: pz };
  }

  look(dx, dy) {
    this.pose.yaw += dx * LOOK_SENS;
    this.pose.pitch = clamp(this.pose.pitch - dy * LOOK_SENS, -1.15, 1.15);
  }

  lookStick(x, y, dt) {
    this.pose.yaw += x * 1.8 * dt;
    this.pose.pitch = clamp(this.pose.pitch - y * 1.4 * dt, -1.15, 1.15);
  }

  move(strafe, forward, dt) {
    const mag = Math.hypot(strafe, forward);
    this.moving = mag > 0.08;
    if (!this.moving) {
      this.applyPose();
      return 0;
    }
    const scale = mag > 1 ? 1 / mag : 1;
    const s = strafe * scale;
    const f = forward * scale;
    const sin = Math.sin(this.pose.yaw);
    const cos = Math.cos(this.pose.yaw);
    const dx = (sin * f + cos * s) * SPEED * dt;
    const dz = (-cos * f + sin * s) * SPEED * dt;
    const next = this.resolve(this.pose.x + dx, this.pose.z + dz);
    const traveled = Math.hypot(next.x - this.pose.x, next.z - this.pose.z);
    this.pose.x = next.x;
    this.pose.z = next.z;
    this.bob += traveled * 9.5;
    this.stepPhase += traveled;
    this.applyPose();
    return traveled;
  }

  faceStation(id) {
    const station = STATIONS[id];
    if (!station) return;
    const dx = station.lookX - this.pose.x;
    const dz = station.lookZ - this.pose.z;
    this.pose.yaw = Math.atan2(dx, -dz);
    this.pose.pitch = id === "cleanup" ? -0.32 : -0.1;
    this.applyPose();
  }

  nearestStation(range = 2.15) {
    let best = null;
    let bestD = range;
    for (const station of Object.values(STATIONS)) {
      const d = Math.hypot(this.pose.x - station.x, this.pose.z - station.z);
      if (d < bestD) {
        bestD = d;
        best = station;
      }
    }
    return best;
  }

  stationList() {
    return Object.values(STATIONS);
  }

  syncChores({ customer, emptySlots, messes }) {
    this.customerVisible = Boolean(customer);
    this.stockVisible = emptySlots > 0;
    this.cleanupVisible = messes > 0;
    this.customer.visible = this.customerVisible;
    this.stockBay.visible = this.stockVisible;
    this.spill.visible = this.cleanupVisible;
    if (this.spillShine) this.spillShine.visible = this.cleanupVisible;
    this.cone.visible = this.cleanupVisible;
  }

  setLighting({ blackout = false, flicker = 0, dim = 0 } = {}) {
    this.blackout = blackout;
    this.flicker = flicker;
    const level = blackout ? 0.015 : Math.max(0.08, 1 - dim) * (flicker > 0 ? flicker : 1);
    this.lightLevel = level;
    this.hemi.intensity = 0.95 * level;
    this.ambient.intensity = 0.46 * level;
    this.lights.forEach((light, i) => {
      const wobble = flicker > 0 ? 0.35 + ((i * 17) % 10) * 0.06 : 1;
      light.intensity = 1.85 * level * wobble;
    });
    this.tubes.forEach((tube) => {
      tube.material.color.setHex(blackout ? 0x1a1e16 : flicker > 0 && flicker < 0.7 ? 0x8a9278 : 0xf4ffe8);
    });
    this.scene.fog.color.setHex(blackout ? 0x020304 : 0x1a2228);
    this.renderer.setClearColor(blackout ? 0x020304 : 0x0b1014, 1);
  }

  update(dt) {
    this.clock += dt;
    this.rainOffset = (this.rainOffset + dt * 0.18) % 1;
    if (this.rainTex) {
      this.rainTex.offset.y = this.rainOffset;
    }
    if (this.customer.visible) {
      this.customer.position.y = Math.sin(this.clock * 2.1) * 0.015;
    }
    if (this.belt) this.belt.position.y = 0.98;
  }

  render() {
    this.applyPose();
    this.renderer.render(this.scene, this.camera);
  }

  project(x, y, z, width, height) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * width,
      y: (-v.y * 0.5 + 0.5) * height,
      visible: v.z < 1 && v.x > -1.2 && v.x < 1.2 && v.y > -1.2 && v.y < 1.2,
    };
  }

  sampleCanvas() {
    this.render();
    const gl = this.renderer.getContext();
    const w = this.renderer.domElement.width;
    const h = this.renderer.domElement.height;
    const pixels = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    let sum = 0;
    let lit = 0;
    const colors = new Set();
    const step = Math.max(1, Math.floor((w * h) / 4000));
    for (let i = 0; i < w * h; i += step) {
      const o = i * 4;
      const lum = pixels[o] + pixels[o + 1] + pixels[o + 2];
      sum += lum;
      if (lum > 24) lit += 1;
      colors.add((pixels[o] << 16) | (pixels[o + 1] << 8) | pixels[o + 2]);
    }
    const samples = Math.ceil((w * h) / step);
    return {
      width: w,
      height: h,
      avg: sum / samples / 3,
      litRatio: lit / samples,
      colors: colors.size,
      blackout: this.blackout,
    };
  }

  dispose() {
    this.renderer.dispose();
  }
}

export { STATIONS };
