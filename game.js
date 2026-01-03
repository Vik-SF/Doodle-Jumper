const canvas = document.getElementById("game");
const container = document.getElementById("game-container");
const ctx = canvas.getContext("2d");
const touchControls = document.getElementById("touch-controls");
const menu = document.getElementById("menu");
const difficultySelect = document.getElementById("difficulty");
const startBtn = document.getElementById("start-btn");
const menuBtn = document.getElementById("menu-btn");
const leaderboardList = document.getElementById("leaderboard-list");
const lbLevelLabel = document.getElementById("lb-level-label");

let W = canvas.width;
let H = canvas.height;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const rand = (min, max) => Math.random() * (max - min) + min;

const PRESETS = {
  Beginner:  { startG: 0.32, gap: [80, 100], gravRamp: 0.10, gapRamp: [18, 22], breakBase: 0.06, breakRamp: 0.15, moveBase: 0.10, moveRamp: 0.18, springRamp: 0.05, springMin: 0.14, springMax: 0.22, rampDiv: 3600, maxFuel: 110, jetDrain: 0.18, jetRegen: 0.08, jetEnabled: true },
  Easy:      { startG: 0.33, gap: [76, 96],  gravRamp: 0.11, gapRamp: [20, 24], breakBase: 0.08, breakRamp: 0.17, moveBase: 0.12, moveRamp: 0.20, springRamp: 0.05, springMin: 0.12, springMax: 0.20, rampDiv: 3300, maxFuel: 100, jetDrain: 0.20, jetRegen: 0.07, jetEnabled: true },
  Medium:    { startG: 0.35, gap: [72, 94],  gravRamp: 0.14, gapRamp: [24, 28], breakBase: 0.12, breakRamp: 0.20, moveBase: 0.16, moveRamp: 0.22, springRamp: 0.06, springMin: 0.10, springMax: 0.18, rampDiv: 3000, maxFuel: 85,  jetDrain: 0.25, jetRegen: 0.06, jetEnabled: true },
  Hard:      { startG: 0.37, gap: [70, 92],  gravRamp: 0.16, gapRamp: [26, 30], breakBase: 0.16, breakRamp: 0.24, moveBase: 0.18, moveRamp: 0.24, springRamp: 0.07, springMin: 0.09, springMax: 0.17, rampDiv: 2600, maxFuel: 70,  jetDrain: 0.30, jetRegen: 0.05, jetEnabled: true },
  Pro:       { startG: 0.39, gap: [68, 90],  gravRamp: 0.18, gapRamp: [28, 32], breakBase: 0.18, breakRamp: 0.26, moveBase: 0.20, moveRamp: 0.26, springRamp: 0.08, springMin: 0.08, springMax: 0.16, rampDiv: 2300, maxFuel: 55,  jetDrain: 0.34, jetRegen: 0.045, jetEnabled: true },
  Extreme:   { startG: 0.41, gap: [66, 88],  gravRamp: 0.22, gapRamp: [30, 34], breakBase: 0.22, breakRamp: 0.30, moveBase: 0.24, moveRamp: 0.30, springRamp: 0.09, springMin: 0.07, springMax: 0.15, rampDiv: 1900, maxFuel: 35,  jetDrain: 0.42, jetRegen: 0.035, jetEnabled: true },
  Insanity:  { startG: 0.5,  gap: [60, 80],  gravRamp: 0.32, gapRamp: [35, 39], breakBase: 0.30, breakRamp: 0.35, moveBase: 0.26, moveRamp: 0.35, springRamp: 0.10, springMin: 0.04, springMax: 0.09, rampDiv: 1400, maxFuel: 0,   jetDrain: 0.5,  jetRegen: 0, jetEnabled: false },
  // Special
  LowGravLab: { startG: 0.22, gap: [84, 110], gravRamp: 0.08, gapRamp: [14, 18], breakBase: 0.10, breakRamp: 0.16, moveBase: 0.14, moveRamp: 0.18, springRamp: 0.03, springMin: 0.18, springMax: 0.28, rampDiv: 2600, maxFuel: 25, jetDrain: 0.18, jetRegen: 0.08, jetEnabled: true },
  WindTunnel: { startG: 0.35, gap: [70, 92], gravRamp: 0.18, gapRamp: [24, 30], breakBase: 0.16, breakRamp: 0.24, moveBase: 0.22, moveRamp: 0.26, springRamp: 0.04, springMin: 0.10, springMax: 0.18, rampDiv: 2400, maxFuel: 70, jetDrain: 0.32, jetRegen: 0.09, jetEnabled: true, windStrength: 0.28, windInterval: 240 },
  Blink: { startG: 0.35, gap: [64, 82], gravRamp: 0.18, gapRamp: [24, 30], breakBase: 0.14, breakRamp: 0.20, moveBase: 0.16, moveRamp: 0.22, springRamp: 0.05, springMin: 0.14, springMax: 0.22, rampDiv: 2200, maxFuel: 80, jetDrain: 0.26, jetRegen: 0.07, jetEnabled: true, blinkPeriod: 150, blinkDuty: 0.5, blinkChance: 0.65 },
  IceAge: { startG: 0.46, gap: [68, 86], gravRamp: 0.20, gapRamp: [26, 30], breakBase: 0.16, breakRamp: 0.20, moveBase: 0.30, moveRamp: 0.10, springRamp: 0.07, springMin: 0.05, springMax: 0.12, rampDiv: 2300, maxFuel: 0, jetDrain: 0.34, jetRegen: 0, jetEnabled: false, frictionDecay: 0.98, moveSpeedScale: 0.55 },
  SpikeFields: { startG: 0.37, gap: [68, 90], gravRamp: 0.20, gapRamp: [26, 30], breakBase: 0.18, breakRamp: 0.24, moveBase: 0.16, moveRamp: 0.22, springRamp: 0.05, springMin: 0.10, springMax: 0.18, rampDiv: 2200, maxFuel: 80, jetDrain: 0.30, jetRegen: 0.06, jetEnabled: true, hazardRate: 0.18 },
  Breakdown: { startG: 0.43, gap: [62, 82],  gravRamp: 0.26, gapRamp: [34, 38], breakBase: 1.0,  breakRamp: 0,    moveBase: 0,    moveRamp: 0,    springRamp: 0.08, springMin: 0.05, springMax: 0.10, rampDiv: 1500, maxFuel: 30,  jetDrain: 0.48, jetRegen: 0.03,  jetEnabled: true, breakOnly: true },
};
const BASE_COLOR = "#0d1726";
const PLATFORM_WIDTH = 80;
const PLATFORM_HEIGHT = 12;

let state = null;
let keys = { left: false, right: false, jet: false };
let currentPreset = PRESETS.Medium;
let paused = true;
const LB_KEY = "frog-jumper-leaderboard";
const EASTER_FUEL_MULT = 5;
const EASTER_TEXT_DURATION = 240; // frames (~4s)
const EASTER_SCORE_TRIGGER = 5200;
const EASTER_SCORE_MAX = 6200;
const DEFAULT_FRICTION = 0.9;

function rampProgress() {
  const div = currentPreset.rampDiv || 3000;
  return clamp(state ? state.score / div : 0, 0, 1);
}

function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(LB_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLeaderboard(data) {
  try {
    localStorage.setItem(LB_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota errors */
  }
}

function recordScore(levelName, score) {
  if (!levelName) return;
  const data = loadLeaderboard();
  const list = data[levelName] || [];
  list.push(score);
  list.sort((a, b) => b - a);
  data[levelName] = list.slice(0, 5);
  saveLeaderboard(data);
}

function renderLeaderboard(levelName) {
  if (!leaderboardList) return;
  const data = loadLeaderboard();
  const list = data[levelName] || [];
  leaderboardList.innerHTML = "";
  if (lbLevelLabel) lbLevelLabel.textContent = levelName || "Endless";
  if (!list.length) {
    const empty = document.createElement("li");
    empty.textContent = "No scores yet.";
    leaderboardList.appendChild(empty);
    return;
  }
  list.forEach((score) => {
    const li = document.createElement("li");
    li.textContent = `${score}`;
    leaderboardList.appendChild(li);
  });
}

function currentDifficulty() {
  const t = rampProgress();
  const gravity = currentPreset.startG + currentPreset.gravRamp * t;
  const gapMin = currentPreset.gap[0] - currentPreset.gapRamp[0] * t;
  const gapMax = currentPreset.gap[1] - currentPreset.gapRamp[1] * t;
  return {
    name: "Endless",
    gravity,
    platformGap: [gapMin, gapMax],
    color: BASE_COLOR,
    difficultyTier: 1 + Math.floor((state ? state.score : 0) / 1500),
  };
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const ratio = 21 / 32;
  const hud = document.getElementById("hud");
  const hudH = hud ? hud.getBoundingClientRect().height : 120;
  const maxH = Math.max(280, Math.min(window.innerHeight - hudH - 30, window.innerHeight - 20));
  const maxW = window.innerWidth - 20;
  let targetW;
  let targetH;

  if (document.fullscreenElement) {
    targetW = window.innerWidth;
    targetH = window.innerHeight;
  } else {
    targetW = Math.min(560, maxW);
    targetH = maxH;
  }

  // enforce aspect ratio and fit within bounds
  if (targetW / targetH > ratio) {
    targetW = targetH * ratio;
  } else {
    targetH = targetW / ratio;
  }

  canvas.width = Math.floor(targetW * dpr);
  canvas.height = Math.floor(targetH * dpr);
  canvas.style.width = `${targetW}px`;
  canvas.style.height = `${targetH}px`;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  W = canvas.width / dpr;
  H = canvas.height / dpr;
  if (state && state.platforms) {
    for (let plat of state.platforms) {
      plat.x = clamp(plat.x, 0, Math.max(0, W - plat.w));
    }
    state.player.x = clamp(state.player.x, 0, Math.max(0, W - state.player.w));
  }
}

class Player {
  constructor() {
    this.w = 36;
    this.h = 32;
    this.reset();
  }

  reset() {
    this.x = W / 2 - this.w / 2;
    this.y = H - 120;
    this.vx = 0;
    this.vy = -8;
    this.maxFuel = currentPreset.maxFuel ?? 100;
    this.jetFuel = currentPreset.jetEnabled ? this.maxFuel : 0;
    this.lastPlatform = null;
  }
}

class Platform {
  constructor(x, y, type = "static", hasSpring = false, opts = {}) {
    this.x = x;
    this.y = y;
    this.w = PLATFORM_WIDTH;
    this.h = PLATFORM_HEIGHT;
    this.type = type; // static | moving | break
    this.hasSpring = hasSpring;
    this.broken = false;
    const moveScale = opts.moveScale ?? 1;
    this.dx = type === "moving" ? rand(1.2, 2.3) * moveScale * (Math.random() < 0.5 ? -1 : 1) : 0;
    this.blink = !!opts.blink;
    this.blinkOffset = opts.blinkOffset ?? 0;
    this.hazard = !!opts.hazard;
  }
}

function pickPlatformKind(score) {
  const t = rampProgress();
  const roll = Math.random();
  const breakProb = currentPreset.breakBase + currentPreset.breakRamp * t;
  const movingProb = currentPreset.moveBase + currentPreset.moveRamp * t;
   if (currentPreset.breakOnly) return "break";
  if (roll < breakProb) return "break";
  if (roll < breakProb + movingProb) return "moving";
  return "static";
}

function springChance() {
  const t = rampProgress();
  const max = currentPreset.springMax ?? 0.18;
  const min = currentPreset.springMin ?? 0.08;
  return clamp(max - currentPreset.springRamp * t, min, max);
}

function spawnPlatform(y, springCounter, score) {
  const kind = pickPlatformKind(score);
  const mustSpring = springCounter >= 5; // keep them present but less frequent
  const hasSpring = mustSpring || Math.random() < springChance(score);
  const safeSpring = kind === "break" ? false : hasSpring; // breakables shouldn't have springs
  const blinkChance = currentPreset.blinkChance ?? 0;
  const doBlink = Math.random() < blinkChance;
  const blinkOffset = Math.floor(Math.random() * (currentPreset.blinkPeriod ?? 120));
  const hazard = currentPreset.hazardRate ? Math.random() < currentPreset.hazardRate : false;
  const p = new Platform(
    rand(16, W - PLATFORM_WIDTH - 16),
    y,
    hazard ? "hazard" : kind,
    hazard ? false : safeSpring,
    {
      moveScale: currentPreset.moveSpeedScale ?? 1,
      blink: doBlink,
      blinkOffset,
      hazard,
    }
  );
  const nextCounter = hasSpring ? 0 : springCounter + 1;
  return { platform: p, springCounter: nextCounter };
}

function initState() {
  const player = new Player();
  const platforms = [];
  let y = H - 40;
  let springCounter = 0;
  for (let i = 0; i < 14; i++) {
    const { platform, springCounter: nextCounter } = spawnPlatform(y, springCounter, 0);
    springCounter = nextCounter;
    platforms.push(platform);
    const baseGap = currentPreset.gap;
    y -= rand(baseGap[0], baseGap[1]);
  }
  // Place player on the lowest platform so the first bounce is guaranteed.
  const lowest = platforms.reduce((a, b) => (a.y > b.y ? a : b));
  player.x = lowest.x + lowest.w / 2 - player.w / 2;
  player.y = lowest.y - player.h - 1;
  player.vy = -13;
  state = {
    player,
    platforms,
    score: 0,
    baseHeight: player.y,
    minHeight: player.y,
    cameraY: 0,
    gameOver: false,
    springCounter,
    scoreSubmitted: false,
    easterEgg: false,
    easterTimer: 0,
    springStreak: 0,
    easterOverrideJet: false,
    tick: 0,
    windDir: 1,
    windTimer: 0,
  };
  paused = false;
}

function handleInput() {
  const speed = 4;
  if (keys.left) state.player.vx = -speed;
  else if (keys.right) state.player.vx = speed;
  else {
    const friction = currentPreset.frictionDecay ?? DEFAULT_FRICTION;
    state.player.vx *= friction;
  }
}

function applyPhysics(dt) {
  const lvl = currentDifficulty();
  const p = state.player;
  const egg = state.easterEgg;

  // Horizontal move
  p.x += p.vx;
  if (p.x < -p.w) p.x = W;
  if (p.x > W) p.x = -p.w;

  // Jetpack
  const jetAllowed = currentPreset.jetEnabled || state.easterOverrideJet;
  if (jetAllowed && keys.jet && p.jetFuel > 0) {
    p.vy -= 0.45;
    const drainBase = currentPreset.jetDrain ?? 0.25;
    const drain = egg ? drainBase * 0.65 : drainBase;
    p.jetFuel = clamp(p.jetFuel - drain * dt, 0, p.maxFuel);
  }

  // Gravity
  p.vy += lvl.gravity * dt;
  p.y += p.vy * dt;

  // Wind (wind tunnel)
  if (currentPreset.windStrength) {
    state.windTimer += dt;
    const interval = currentPreset.windInterval ?? 240;
    if (state.windTimer >= interval) {
      state.windDir *= -1;
      state.windTimer = 0;
    }
    p.vx += currentPreset.windStrength * state.windDir * dt;
  }

  // Fuel regen when falling gently or grounded
  if (jetAllowed && p.vy > -2 && p.vy < 4) {
    const regenBase = currentPreset.jetRegen ?? 0.06;
    const regen = egg ? regenBase * 1.8 : regenBase;
    p.jetFuel = clamp(p.jetFuel + regen * dt, 0, p.maxFuel);
  }

  // Camera follows upward climb
  state.cameraY = Math.min(state.cameraY, p.y - H * 0.35);
  state.minHeight = Math.min(state.minHeight, p.y);
  const heightClimbed = Math.max(0, state.baseHeight - state.minHeight);
  state.score = Math.floor(heightClimbed);
}

function updatePlatforms(dt) {
  for (let plat of state.platforms) {
    if (plat.type === "moving") {
      plat.x += plat.dx * dt;
      if (plat.x <= 8 || plat.x + plat.w >= W - 8) {
        plat.dx *= -1;
        plat.x = clamp(plat.x, 8, W - plat.w - 8);
      }
    }
  }
}

function collidePlatforms() {
  const p = state.player;
  let landed = false;

  for (let plat of state.platforms) {
    // Blink logic: skip if invisible
    const visible = platformVisible(plat);
    if (!visible) continue;

    if (plat.type === "break" && plat.broken) continue;

    const withinX = p.x + p.w > plat.x && p.x < plat.x + plat.w;
    const hittingFromAbove = p.vy > 0 && p.y + p.h <= plat.y + 10;
    const tolerance = Math.max(10, Math.min(18, Math.abs(p.vy)));
    const withinY = p.y + p.h >= plat.y && p.y + p.h <= plat.y + plat.h + tolerance;

    // Hazard tiles: touching them ends run
    if (plat.type === "hazard" && withinX && withinY) {
      state.gameOver = true;
      return;
    }

    if (withinX && hittingFromAbove && withinY) {
      if (plat.type === "break" && !plat.broken) {
        plat.broken = true; // break after first use
      }
      landed = true;
      p.y = plat.y - p.h;
      if (plat.hasSpring) {
        p.vy = -20;
        state.springStreak = state.springStreak + 1;
        if (currentPreset.jetEnabled || state.easterOverrideJet) {
          p.jetFuel = clamp(p.jetFuel + 14, 0, p.maxFuel);
        }
      } else {
        p.vy = -13;
        state.springStreak = 0;
      }
      state.lastPlatform = plat;

    }
  }

  // Gentle fuel top-up on safe landings
  if (landed && currentPreset.jetEnabled && state.player.jetFuel < state.player.maxFuel * 0.9) {
    state.player.jetFuel += 0.25;
  }

  // Respawn if falling off screen
  if (p.y - state.cameraY > H + 80) {
    const meetsScore = state.score >= EASTER_SCORE_TRIGGER && state.score <= EASTER_SCORE_MAX;
    const meetsSprings = state.springStreak >= 3;
    if (!state.easterEgg && meetsScore && meetsSprings) {
      triggerEasterEgg(p);
      state.gameOver = false;
      state.springStreak = 0;
      // pull player back into view
      p.y = state.cameraY + H * 0.4;
      p.vy = -16;
      state.springStreak = 0;
    } else {
      state.gameOver = true;
      state.springStreak = 0;
    }
  }
}

function recyclePlatforms() {
  const lvl = currentDifficulty();
  const minGap = lvl.platformGap[0];
  const maxGap = lvl.platformGap[1];

  let highest = Math.min(...state.platforms.map((p) => p.y));

  for (let plat of state.platforms) {
    if (plat.y - state.cameraY > H + 40) {
      const targetY = highest - rand(minGap, maxGap);
      const spawn = spawnPlatform(targetY, state.springCounter, state.score);
      state.springCounter = spawn.springCounter;
      plat.x = spawn.platform.x;
      plat.y = spawn.platform.y;
      plat.type = spawn.platform.type;
      plat.hasSpring = spawn.platform.hasSpring;
      plat.broken = false;
      plat.dx = spawn.platform.dx;
      plat.blink = spawn.platform.blink;
      plat.blinkOffset = spawn.platform.blinkOffset;
      plat.hazard = spawn.platform.hazard;
      highest = plat.y;
    }
  }
}

function drawBackground() {
  const lvl = currentDifficulty();
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  const top = lvl.color;
  const bottom = "#060912";
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
}

function drawPlatforms() {
  for (let plat of state.platforms) {
    const visible = platformVisible(plat);
    if (!visible) continue;
    const y = plat.y - state.cameraY;
    ctx.save();
    let color = "#87f28c"; // static
    if (plat.type === "moving") color = "#6ec7ff";
    if (plat.type === "break") {
      color = "#c47a4a";
      if (plat.broken) ctx.globalAlpha = 0.35;
    }
    if (plat.type === "hazard") color = "#e35b5b";
    ctx.fillStyle = color;
    ctx.fillRect(plat.x, y, plat.w, plat.h);
    if (plat.type === "hazard") {
      ctx.fillStyle = "#ffb2b2";
      ctx.fillRect(plat.x, y - 6, plat.w, 6);
    }
    if (plat.hasSpring) {
      ctx.fillStyle = "#d0fbff";
      ctx.fillRect(plat.x + plat.w * 0.34, y - 6, plat.w * 0.32, 6);
      ctx.fillStyle = "#8cf3ff";
      ctx.fillRect(plat.x + plat.w * 0.36, y - 10, plat.w * 0.28, 4);
    }
    ctx.restore();
  }
}

function drawPlayer() {
  const p = state.player;
  const y = p.y - state.cameraY;

  // Body
  ctx.fillStyle = "#6ee882";
  ctx.fillRect(p.x, y, p.w, p.h);

  // Eyes
  ctx.fillStyle = "#0c2818";
  ctx.fillRect(p.x + 6, y + 6, 6, 6);
  ctx.fillRect(p.x + p.w - 12, y + 6, 6, 6);

  // Jetpack tank
  ctx.fillStyle = "#444b63";
  ctx.fillRect(p.x - 6, y + 6, 8, p.h - 12);

  // Jet flame if active
  if (keys.jet && p.jetFuel > 0) {
    ctx.fillStyle = "#ff9d3a";
    ctx.fillRect(p.x - 4, y + p.h - 6, 6, 16);
    ctx.fillStyle = "#ffd966";
    ctx.fillRect(p.x - 2, y + p.h + 6, 4, 10);
  }
}

function drawHUD() {
  if (!state) return;
  document.getElementById("score").textContent = `Score: ${state.score}`;
  document.getElementById("level").textContent = `Level: ${difficultySelect ? difficultySelect.value : "Endless"}`;
  const fuelEl = document.getElementById("fuel");
  if (currentPreset.jetEnabled || state.easterOverrideJet) {
    fuelEl.textContent = `Fuel: ${Math.round(state.player.jetFuel)}%`;
  } else {
    fuelEl.textContent = "Fuel: N/A";
  }
}

function drawEasterEggText() {
  if (!state || !state.easterEgg || state.easterTimer <= 0) return;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f7f27b";
  ctx.textAlign = "center";
  ctx.font = "bold 26px 'Segoe UI', sans-serif";
  ctx.fillText("CONGRATS", W / 2, H / 2 - 8);
  ctx.font = "16px 'Segoe UI', sans-serif";
  ctx.fillText("CREATED BY V", W / 2, H / 2 + 18);
  ctx.restore();
}

function platformVisible(plat) {
  if (!plat.blink) return true;
  const period = currentPreset.blinkPeriod ?? 120;
  const duty = currentPreset.blinkDuty ?? 0.5;
  const phase = ((state.tick + plat.blinkOffset) % period) / period;
  return phase < duty;
}

function maybeSubmitScore() {
  if (!state || !state.gameOver || state.scoreSubmitted) return;
  const levelName = difficultySelect ? difficultySelect.value : "Endless";
  recordScore(levelName, state.score);
  renderLeaderboard(levelName);
  state.scoreSubmitted = true;
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f5f7ff";
  ctx.textAlign = "center";
  ctx.font = "24px 'Segoe UI', sans-serif";
  ctx.fillText("Jetpack down!", W / 2, H / 2 - 20);
  ctx.font = "16px 'Segoe UI', sans-serif";
  ctx.fillText("Press Restart or R to try again", W / 2, H / 2 + 8);
}

let last = 0;
function loop(ts) {
  const dt = clamp((ts - last) / 16.67, 0.5, 2.5); // normalize to 60fps step scale
  last = ts;

  drawBackground();

  if (state && !paused) {
    state.tick += 1;
    if (!state.gameOver) {
      handleInput();
      applyPhysics(dt);
      updatePlatforms(dt);
      collidePlatforms();
      recyclePlatforms();
      if (state.easterEgg && state.easterTimer > 0) {
        state.easterTimer -= 1;
      }
    }
    drawPlatforms();
    drawPlayer();
    drawHUD();
    drawEasterEggText();
    if (state.gameOver) {
      drawGameOver();
      maybeSubmitScore();
    }
  }

  requestAnimationFrame(loop);
}

function bindInput() {
  window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
    if (e.code === "ArrowUp" || e.code === "Space") keys.jet = true;
    if (e.code === "KeyR" && state.gameOver) initState();
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
    if (e.code === "ArrowUp" || e.code === "Space") keys.jet = false;
  });

  if (touchControls) {
    const press = (dir) => {
      if (dir === "left") keys.left = true;
      if (dir === "right") keys.right = true;
    };
    const release = (dir) => {
      if (dir === "left") keys.left = false;
      if (dir === "right") keys.right = false;
    };
    const jetOn = () => (keys.jet = true);
    const jetOff = () => (keys.jet = false);

    touchControls.querySelectorAll("button[data-dir]").forEach((btn) => {
      const dir = btn.getAttribute("data-dir");
      btn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        press(dir);
      });
      btn.addEventListener("touchend", (e) => {
        e.preventDefault();
        release(dir);
      });
      btn.addEventListener("touchcancel", (e) => {
        e.preventDefault();
        release(dir);
      });
      btn.addEventListener("mousedown", () => press(dir));
      btn.addEventListener("mouseup", () => release(dir));
      btn.addEventListener("mouseleave", () => release(dir));
    });

    const jetBtn = touchControls.querySelector("button[data-action='jet']");
    if (jetBtn) {
      ["touchstart", "mousedown"].forEach((ev) =>
        jetBtn.addEventListener(ev, (e) => {
          e.preventDefault();
          jetOn();
        })
      );
      ["touchend", "touchcancel", "mouseup", "mouseleave"].forEach((ev) =>
        jetBtn.addEventListener(ev, (e) => {
          e.preventDefault();
          jetOff();
        })
      );
    }
  }
}

function bindRestartButton() {
  const btn = document.getElementById("restart");
  btn.addEventListener("click", initState);
}

function bindMenu() {
  if (!startBtn || !menu || !difficultySelect) return;
  startBtn.addEventListener("click", () => {
    const val = difficultySelect.value;
    currentPreset = PRESETS[val] || PRESETS.Medium;
    menu.style.display = "none";
    initState();
    paused = false;
    renderLeaderboard(val);
  });
}

function bindMenuButton() {
  if (!menuBtn || !menu) return;
  menuBtn.addEventListener("click", () => {
    paused = true;
    state = null;
    menu.style.display = "flex";
    const val = difficultySelect ? difficultySelect.value : "Endless";
    renderLeaderboard(val);
  });
}

function triggerEasterEgg(player) {
  state.easterEgg = true;
  state.easterTimer = EASTER_TEXT_DURATION;
  // Respawn in-place with a bounce
  player.vy = -16;
  // Super fuel for this life
  player.maxFuel = Math.max(1, (currentPreset.maxFuel ?? 100) * EASTER_FUEL_MULT);
  player.jetFuel = player.maxFuel;
  state.easterOverrideJet = true;
}

function bindFullscreenButton() {
  const btn = document.getElementById("fullscreen");
  const updateLabel = () => {
    btn.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
  };
  btn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });
  document.addEventListener("fullscreenchange", () => {
    resizeCanvas();
    updateLabel();
  });
  updateLabel();
}

function start() {
  resizeCanvas();
  bindInput();
  bindRestartButton();
  bindMenu();
  bindMenuButton();
  bindFullscreenButton();
  window.addEventListener("resize", resizeCanvas);
  const initialLevel = difficultySelect ? difficultySelect.value : "Endless";
  renderLeaderboard(initialLevel);
  // wait for user to start from menu
  requestAnimationFrame(loop);
}

start();

