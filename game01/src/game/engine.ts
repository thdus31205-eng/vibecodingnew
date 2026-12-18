import { H, W, drawTerrain, isWaterAt } from "./terrain";

export type GameStatus = "title" | "playing" | "paused" | "gameover";

export interface HudState {
  score: number;
  hiScore: number;
  lives: number;
  stage: number;
  status: GameStatus;
  /** 보스 남은 체력 비율 (0~1), 보스가 없으면 null */
  bossHp: number | null;
}

type Layer = "air" | "ground";
type EnemyKind = "drone" | "diver" | "gunship" | "turret" | "tank" | "bunker" | "citadel";

interface Core {
  dx: number;
  dy: number;
  alive: boolean;
}

interface Enemy {
  kind: EnemyKind;
  layer: Layer;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ox: number;
  r: number;
  hp: number;
  t: number;
  fireT: number;
  score: number;
  flash: number;
  dead: boolean;
  cores?: Core[];
  maxHp?: number;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dead: boolean;
}

interface Bomb {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  dur: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
}

interface Crater {
  x: number;
  y: number;
  r: number;
}

const KEYS = {
  left: ["ArrowLeft", "KeyA"],
  right: ["ArrowRight", "KeyD"],
  up: ["ArrowUp", "KeyW"],
  down: ["ArrowDown", "KeyS"],
  fire: ["KeyZ", "KeyJ", "Space"],
  bomb: ["KeyX", "KeyK"],
} as const;
type Action = keyof typeof KEYS;

const PLAYER_SPEED = 230;
const CROSS_DIST = 120;
const BASE_SCROLL = 45;
const STAGE_LENGTH = 70; // 보스 등장까지 초
const BOSS_STOP_Y = 170;
const HI_KEY = "game01-hiscore";

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const dist2 = (ax: number, ay: number, bx: number, by: number) => (ax - bx) ** 2 + (ay - by) ** 2;

export class Game {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private last = 0;
  private onHud: (hud: HudState) => void;
  private lastHudKey = "";

  status: GameStatus = "title";
  private keys = new Set<string>();
  private pointer: { sx: number; sy: number; px: number; py: number } | null = null;

  private player = { x: W / 2, y: H - 90, inv: 0, fireT: 0, alive: true, respawnT: 0 };
  private enemies: Enemy[] = [];
  private shots: Bullet[] = [];
  private enemyShots: Bullet[] = [];
  private bombs: Bomb[] = [];
  private particles: Particle[] = [];
  private craters: Crater[] = [];

  private dist = 0;
  private scroll = BASE_SCROLL;
  private time = 0;
  private stageTime = 0;
  private stage = 1;
  private score = 0;
  private hiScore = 0;
  private lives = 3;
  private nextExtra = 20000;
  private airT = 1;
  private groundT = 2;
  private boss: Enemy | null = null;
  private banner = { text: "", sub: "", t: 0 };
  private shake = 0;

  constructor(canvas: HTMLCanvasElement, onHud: (hud: HudState) => void) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context를 사용할 수 없습니다.");
    this.ctx = ctx;
    this.onHud = onHud;
    const dpr = 2;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.hiScore = Number(localStorage.getItem(HI_KEY) ?? 0) || 0;
    this.emitHud();
  }

  // ───────────────────────── 생명주기 / 입력 ─────────────────────────

  start() {
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - this.last) / 1000, 1 / 30);
      this.last = now;
      if (this.status === "playing") this.update(dt);
      else if (this.status !== "paused") this.idle(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }

  newGame() {
    this.player = { x: W / 2, y: H - 90, inv: 2, fireT: 0, alive: true, respawnT: 0 };
    this.enemies = [];
    this.shots = [];
    this.enemyShots = [];
    this.bombs = [];
    this.particles = [];
    this.craters = [];
    this.time = 0;
    this.stageTime = 0;
    this.stage = 1;
    this.score = 0;
    this.lives = 3;
    this.nextExtra = 20000;
    this.airT = 1.5;
    this.groundT = 2.5;
    this.boss = null;
    this.scroll = BASE_SCROLL;
    this.status = "playing";
    this.showBanner("STAGE 1", "READY");
    this.emitHud();
  }

  togglePause() {
    if (this.status === "playing") this.status = "paused";
    else if (this.status === "paused") {
      this.status = "playing";
      this.last = performance.now();
    }
    this.keys.clear();
    this.emitHud();
  }

  setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  releaseAll() {
    this.keys.clear();
    this.pointer = null;
  }

  pointerStart(x: number, y: number) {
    this.pointer = { sx: x, sy: y, px: this.player.x, py: this.player.y };
  }

  pointerMove(x: number, y: number) {
    if (!this.pointer || !this.player.alive || this.status !== "playing") return;
    this.player.x = clamp(this.pointer.px + (x - this.pointer.sx) * 1.3, 16, W - 16);
    this.player.y = clamp(this.pointer.py + (y - this.pointer.sy) * 1.3, CROSS_DIST + 20, H - 30);
  }

  pointerEnd() {
    this.pointer = null;
  }

  private pressed(a: Action) {
    return KEYS[a].some((k) => this.keys.has(k));
  }

  private get difficulty() {
    return 1 + (this.stage - 1) * 0.3 + Math.min(this.stageTime / STAGE_LENGTH, 1) * 0.2;
  }

  // ───────────────────────── 업데이트 ─────────────────────────

  private idle(dt: number) {
    this.dist += BASE_SCROLL * dt;
    this.time += dt;
    this.updateParticles(dt, BASE_SCROLL);
  }

  private update(dt: number) {
    this.time += dt;
    this.stageTime += dt;
    this.scroll = this.boss && this.boss.y >= BOSS_STOP_Y ? 0 : BASE_SCROLL;
    this.dist += this.scroll * dt;
    this.shake = Math.max(0, this.shake - dt * 20);
    if (this.banner.t > 0) this.banner.t -= dt;

    this.updatePlayer(dt);
    this.spawn(dt);
    this.updateEnemies(dt);
    this.updateBullets(dt);
    this.updateBombs(dt);
    this.updateParticles(dt, this.scroll);
    this.collide();

    this.enemies = this.enemies.filter((e) => !e.dead);
    this.shots = this.shots.filter((b) => !b.dead);
    this.enemyShots = this.enemyShots.filter((b) => !b.dead);

    if (this.score >= this.nextExtra) {
      this.lives++;
      this.nextExtra += 20000;
      this.showBanner("1UP", "");
    }
    this.emitHud();
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    if (p.inv > 0) p.inv -= dt;
    if (!p.alive) {
      p.respawnT -= dt;
      if (p.respawnT <= 0) {
        Object.assign(p, { x: W / 2, y: H - 90, alive: true, inv: 2.5 });
        this.enemyShots = [];
      }
      return;
    }

    let dx = 0;
    let dy = 0;
    if (this.pressed("left")) dx -= 1;
    if (this.pressed("right")) dx += 1;
    if (this.pressed("up")) dy -= 1;
    if (this.pressed("down")) dy += 1;
    if (dx && dy) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }
    p.x = clamp(p.x + dx * PLAYER_SPEED * dt, 16, W - 16);
    p.y = clamp(p.y + dy * PLAYER_SPEED * dt, CROSS_DIST + 20, H - 30);

    const touching = this.pointer !== null;
    p.fireT -= dt;
    if ((this.pressed("fire") || touching) && p.fireT <= 0) {
      this.shots.push({ x: p.x - 6, y: p.y - 14, vx: 0, vy: -620, r: 3, dead: false });
      this.shots.push({ x: p.x + 6, y: p.y - 14, vx: 0, vy: -620, r: 3, dead: false });
      p.fireT = 0.11;
    }
    if ((this.pressed("bomb") || touching) && this.bombs.length === 0) {
      this.bombs.push({ sx: p.x, sy: p.y, tx: p.x, ty: p.y - CROSS_DIST, t: 0, dur: 0.45 });
    }
  }

  private spawn(dt: number) {
    const d = this.difficulty;

    if (!this.boss && this.stageTime >= STAGE_LENGTH) {
      this.spawnBoss();
    }

    this.airT -= dt;
    if (this.airT <= 0) {
      this.airT = rand(1.1, 2.0) / d * (this.boss ? 1.8 : 1);
      const roll = Math.random();
      if (roll < 0.45) {
        // 편대 드론
        const baseX = rand(60, W - 60);
        const n = 3 + Math.floor(d);
        for (let i = 0; i < n; i++) {
          this.addEnemy("drone", "air", baseX, -20 - i * 34, { ox: baseX, t: -i * 0.25 });
        }
      } else if (roll < 0.8) {
        const n = 2 + Math.floor(d * 0.8);
        for (let i = 0; i < n; i++) {
          this.addEnemy("diver", "air", rand(30, W - 30), -20 - i * 40);
        }
      } else if (!this.boss) {
        this.addEnemy("gunship", "air", rand(70, W - 70), -30);
      }
    }

    if (this.boss) return;
    this.groundT -= dt;
    if (this.groundT <= 0) {
      this.groundT = rand(1.4, 2.6) / d;
      const roll = Math.random();
      const kind: EnemyKind = roll < 0.45 ? "turret" : roll < 0.8 ? "tank" : "bunker";
      for (let tries = 0; tries < 10; tries++) {
        const x = rand(24, W - 24);
        if (!isWaterAt(x, -20, this.dist)) {
          this.addEnemy(kind, "ground", x, -20);
          break;
        }
      }
    }
  }

  private spawnBoss() {
    const boss = this.addEnemy("citadel", "ground", W / 2, -90);
    boss.cores = [
      { dx: -44, dy: -36, alive: true },
      { dx: 44, dy: -36, alive: true },
      { dx: -44, dy: 36, alive: true },
      { dx: 44, dy: 36, alive: true },
    ];
    this.boss = boss;
    this.showBanner("WARNING", "지상 요새 접근 중 — 코어를 폭격하라");
  }

  private addEnemy(kind: EnemyKind, layer: Layer, x: number, y: number, extra: Partial<Enemy> = {}) {
    const stats: Record<EnemyKind, { r: number; hp: number; score: number }> = {
      drone: { r: 11, hp: 1, score: 100 },
      diver: { r: 12, hp: 2, score: 200 },
      gunship: { r: 20, hp: 6, score: 800 },
      turret: { r: 12, hp: 1, score: 300 },
      tank: { r: 12, hp: 1, score: 400 },
      bunker: { r: 16, hp: 2, score: 800 },
      citadel: { r: 80, hp: 3, score: 6000 },
    };
    const s = stats[kind];
    const e: Enemy = {
      kind,
      layer,
      x,
      y,
      vx: kind === "tank" ? (Math.random() < 0.5 ? -28 : 28) : 0,
      vy: 0,
      ox: x,
      r: s.r,
      hp: s.hp + (kind === "gunship" ? this.stage - 1 : 0),
      t: 0,
      fireT: rand(0.6, 1.6),
      score: s.score,
      flash: 0,
      dead: false,
      ...extra,
    };
    e.maxHp = e.hp;
    this.enemies.push(e);
    return e;
  }

  private aimAt(x: number, y: number, speed: number, spread = 0) {
    const p = this.player;
    const a = Math.atan2(p.y - y, p.x - x) + spread;
    this.enemyShots.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 3.5, dead: false });
  }

  private ring(x: number, y: number, n: number, speed: number, offset = 0) {
    for (let i = 0; i < n; i++) {
      const a = offset + (i / n) * Math.PI * 2;
      this.enemyShots.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 3.5, dead: false });
    }
  }

  private updateEnemies(dt: number) {
    const d = this.difficulty;
    const bulletSpeed = 140 + d * 25;
    const p = this.player;
    const canShoot = (e: Enemy) => p.alive && e.y > 10 && e.y < p.y - 60;

    for (const e of this.enemies) {
      e.t += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.fireT -= dt;
      if (e.layer === "ground") e.y += this.scroll * dt;

      switch (e.kind) {
        case "drone":
          e.y += (90 + d * 15) * dt;
          e.x = e.ox + Math.sin(Math.max(e.t, 0) * 3) * 45;
          if (e.fireT <= 0 && canShoot(e)) {
            if (Math.random() < 0.35) this.aimAt(e.x, e.y, bulletSpeed);
            e.fireT = rand(1.5, 3) / d;
          }
          break;
        case "diver":
          if (e.t < 0.9) {
            e.y += 120 * dt;
          } else {
            if (e.vx === 0 && e.vy === 0) {
              const a = Math.atan2(p.y - e.y, p.x - e.x);
              const sp = 230 + d * 30;
              e.vx = Math.cos(a) * sp;
              e.vy = Math.max(Math.sin(a) * sp, 80);
              if (canShoot(e)) this.aimAt(e.x, e.y, bulletSpeed);
            }
            e.x += e.vx * dt;
            e.y += e.vy * dt;
          }
          break;
        case "gunship":
          if (e.t < 1.6) e.y += 70 * dt;
          else if (e.t > 6) e.y += 110 * dt;
          e.x += Math.sin(e.t * 1.2) * 30 * dt;
          if (e.fireT <= 0 && e.t > 1.2 && e.t < 6 && canShoot(e)) {
            for (let i = -2; i <= 2; i++) this.aimAt(e.x, e.y + 10, bulletSpeed * 0.9, i * 0.22);
            e.fireT = 1.1 / d;
          }
          break;
        case "turret":
          if (e.fireT <= 0 && canShoot(e)) {
            this.aimAt(e.x, e.y, bulletSpeed);
            e.fireT = rand(1.6, 2.4) / d;
          }
          break;
        case "tank": {
          const nx = e.x + e.vx * dt;
          if (nx < 16 || nx > W - 16 || isWaterAt(nx + Math.sign(e.vx) * 12, e.y, this.dist)) e.vx = -e.vx;
          else e.x = nx;
          if (e.fireT <= 0 && canShoot(e)) {
            this.aimAt(e.x, e.y, bulletSpeed * 0.9);
            e.fireT = rand(2, 3) / d;
          }
          break;
        }
        case "citadel":
          if (e.y < BOSS_STOP_Y) e.y += BASE_SCROLL * 0.6 * dt;
          if (e.fireT <= 0 && e.y > 40 && p.alive) {
            const cores = e.cores ?? [];
            const live = cores.filter((c) => c.alive);
            if (live.length) {
              for (const c of live) this.aimAt(e.x + c.dx, e.y + c.dy, bulletSpeed, rand(-0.1, 0.1));
              e.fireT = 1.3 / d;
            } else {
              this.ring(e.x, e.y, 14, bulletSpeed * 0.8, e.t);
              e.fireT = 0.9 / d;
            }
          }
          break;
        case "bunker":
          break;
      }

      if (e.y > H + 100 || e.x < -80 || e.x > W + 80) {
        e.dead = true;
        if (e === this.boss) this.boss = null;
      }
    }
  }

  private updateBullets(dt: number) {
    for (const b of this.shots) {
      b.y += b.vy * dt;
      if (b.y < -10) b.dead = true;
    }
    for (const b of this.enemyShots) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -10 || b.x > W + 10 || b.y < -10 || b.y > H + 10) b.dead = true;
    }
  }

  private updateBombs(dt: number) {
    for (const b of this.bombs) {
      b.t += dt;
      b.ty += this.scroll * dt;
    }
    const landed = this.bombs.filter((b) => b.t >= b.dur);
    this.bombs = this.bombs.filter((b) => b.t < b.dur);
    for (const b of landed) this.explodeBomb(b.tx, b.ty);
  }

  private updateParticles(dt: number, scroll: number) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
    for (const c of this.craters) c.y += scroll * dt;
    this.craters = this.craters.filter((c) => c.y < H + 40);
  }

  // ───────────────────────── 충돌 ─────────────────────────

  private collide() {
    for (const b of this.shots) {
      for (const e of this.enemies) {
        if (e.dead || e.layer !== "air") continue;
        if (dist2(b.x, b.y, e.x, e.y) < (e.r + b.r) ** 2) {
          b.dead = true;
          this.damage(e, 1);
          break;
        }
      }
    }

    const p = this.player;
    if (!p.alive || p.inv > 0) return;
    for (const b of this.enemyShots) {
      if (dist2(b.x, b.y, p.x, p.y) < (b.r + 4) ** 2) {
        b.dead = true;
        this.killPlayer();
        return;
      }
    }
    for (const e of this.enemies) {
      if (e.layer === "air" && dist2(e.x, e.y, p.x, p.y) < (e.r + 8) ** 2) {
        this.damage(e, 99);
        this.killPlayer();
        return;
      }
    }
  }

  private explodeBomb(x: number, y: number) {
    const R = 22;
    this.burst(x, y, 10, ["#fde68a", "#f97316", "#78716c"], 70);
    let hit = false;
    for (const e of this.enemies) {
      if (e.dead || e.layer !== "ground") continue;
      if (e.kind === "citadel" && e.cores) {
        const live = e.cores.filter((c) => c.alive);
        for (const c of live) {
          if (dist2(x, y, e.x + c.dx, e.y + c.dy) < 26 ** 2) {
            c.alive = false;
            hit = true;
            e.flash = 0.15;
            this.score += 1000;
            this.burst(e.x + c.dx, e.y + c.dy, 22, ["#fde68a", "#ef4444", "#57534e"], 140);
            this.shake = 4;
          }
        }
        if (!live.length && dist2(x, y, e.x, e.y) < 30 ** 2) {
          hit = true;
          this.damage(e, 1);
        }
      } else if (dist2(x, y, e.x, e.y) < (e.r + R) ** 2) {
        hit = true;
        this.damage(e, 1);
      }
    }
    if (!hit) this.craters.push({ x, y, r: 7 });
  }

  private damage(e: Enemy, n: number) {
    e.hp -= n;
    e.flash = 0.08;
    if (e.hp > 0) return;
    e.dead = true;
    this.score += e.score;
    if (e.kind === "citadel") {
      this.boss = null;
      this.shake = 12;
      for (let i = 0; i < 8; i++) {
        this.burst(e.x + rand(-60, 60), e.y + rand(-60, 60), 24, ["#fde68a", "#f97316", "#ef4444", "#44403c"], 200);
      }
      this.craters.push({ x: e.x, y: e.y, r: 50 });
      this.enemyShots = [];
      this.stage++;
      this.stageTime = 0;
      this.groundT = 3;
      this.showBanner(`STAGE ${this.stage}`, "요새 파괴! 보너스 +6000");
      return;
    }
    const big = e.kind === "gunship" || e.kind === "bunker";
    this.burst(e.x, e.y, big ? 28 : 16, ["#fde68a", "#fb923c", "#ef4444", "#57534e"], big ? 160 : 110);
    if (e.layer === "ground") this.craters.push({ x: e.x, y: e.y, r: e.r * 0.9 });
    if (big) this.shake = 5;
  }

  private killPlayer() {
    const p = this.player;
    this.burst(p.x, p.y, 40, ["#ffffff", "#7dd3fc", "#fde68a", "#f97316"], 220);
    this.shake = 10;
    p.alive = false;
    this.bombs = [];
    this.lives--;
    if (this.lives <= 0) {
      this.status = "gameover";
      if (this.score > this.hiScore) {
        this.hiScore = this.score;
        localStorage.setItem(HI_KEY, String(this.hiScore));
      }
    } else {
      p.respawnT = 1.3;
    }
    this.emitHud();
  }

  private burst(x: number, y: number, n: number, colors: string[], speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * speed;
      const life = rand(0.35, 0.9);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life,
        max: life,
        size: rand(2, 5),
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  private showBanner(text: string, sub: string) {
    this.banner = { text, sub, t: 2.5 };
  }

  private emitHud() {
    const boss = this.boss;
    let bossHp: number | null = null;
    if (boss && boss.cores) {
      const total = boss.cores.length + (boss.maxHp ?? 1);
      const left = boss.cores.filter((c) => c.alive).length + Math.max(boss.hp, 0);
      bossHp = left / total;
    }
    const hud: HudState = {
      score: this.score,
      hiScore: Math.max(this.hiScore, this.score),
      lives: this.lives,
      stage: this.stage,
      status: this.status,
      bossHp,
    };
    const key = JSON.stringify(hud);
    if (key !== this.lastHudKey) {
      this.lastHudKey = key;
      this.onHud(hud);
    }
  }

  // ───────────────────────── 렌더링 ─────────────────────────

  private draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-this.shake, this.shake), rand(-this.shake, this.shake));

    drawTerrain(ctx, this.dist);

    for (const c of this.craters) {
      ctx.fillStyle = "rgba(30, 24, 18, 0.55)";
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.r, c.r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const e of this.enemies) if (e.layer === "ground") this.drawEnemy(e);

    // 폭탄 낙하 지점 및 폭탄
    for (const b of this.bombs) {
      const k = b.t / b.dur;
      const x = b.sx + (b.tx - b.sx) * k;
      const y = b.sy + (b.ty - b.sy) * k;
      ctx.strokeStyle = "rgba(250, 204, 21, 0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.tx, b.ty, 10 * (1 - k) + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#1f2937";
      ctx.beginPath();
      ctx.arc(x, y, 4.5 - k * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 공중 물체 그림자
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    for (const e of this.enemies) {
      if (e.layer !== "air") continue;
      ctx.beginPath();
      ctx.ellipse(e.x + 14, e.y + 26, e.r * 0.9, e.r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const p = this.player;
    const playing = this.status !== "title";
    if (playing && p.alive) {
      ctx.beginPath();
      ctx.ellipse(p.x + 18, p.y + 34, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const e of this.enemies) if (e.layer === "air") this.drawEnemy(e);

    if (playing && p.alive && !(p.inv > 0 && Math.floor(this.time * 12) % 2 === 0)) {
      this.drawPlayer(p.x, p.y);
    }

    ctx.fillStyle = "#fef08a";
    for (const b of this.shots) ctx.fillRect(b.x - 1.5, b.y - 6, 3, 12);

    for (const b of this.enemyShots) {
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r - 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(pt.life / pt.max, 0);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    if (this.status === "playing" && p.alive) this.drawCrosshair(p.x, p.y - CROSS_DIST);

    if (this.banner.t > 0 && this.status === "playing") {
      ctx.globalAlpha = Math.min(this.banner.t, 1);
      ctx.textAlign = "center";
      ctx.fillStyle = this.banner.text === "WARNING" ? "#f87171" : "#ffffff";
      ctx.font = "bold 30px ui-monospace, monospace";
      ctx.fillText(this.banner.text, W / 2, H / 2 - 40);
      if (this.banner.sub) {
        ctx.font = "13px ui-sans-serif, sans-serif";
        ctx.fillStyle = "#e5e7eb";
        ctx.fillText(this.banner.sub, W / 2, H / 2 - 14);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  private drawCrosshair(x: number, y: number) {
    const ctx = this.ctx;
    const locked = this.enemies.some((e) => {
      if (e.layer !== "ground") return false;
      if (e.kind === "citadel" && e.cores) {
        const live = e.cores.filter((c) => c.alive);
        if (!live.length) return dist2(x, y, e.x, e.y) < 30 ** 2;
        return live.some((c) => dist2(x, y, e.x + c.dx, e.y + c.dy) < 26 ** 2);
      }
      return dist2(x, y, e.x, e.y) < (e.r + 18) ** 2;
    });
    const blink = locked && Math.floor(this.time * 10) % 2 === 0;
    ctx.strokeStyle = locked ? (blink ? "#ef4444" : "#fca5a5") : "rgba(147, 197, 253, 0.9)";
    ctx.lineWidth = 2;
    const s = 10;
    const g = 4;
    ctx.beginPath();
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      ctx.moveTo(x + sx * s, y + sy * (s - g));
      ctx.lineTo(x + sx * s, y + sy * s);
      ctx.lineTo(x + sx * (s - g), y + sy * s);
    }
    ctx.stroke();
    if (locked) {
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  private drawPlayer(x: number, y: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    // 엔진 불꽃
    const f = 6 + Math.sin(this.time * 40) * 2;
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(-4, 13);
    ctx.lineTo(0, 13 + f);
    ctx.lineTo(4, 13);
    ctx.fill();
    // 동체
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(5, -6);
    ctx.lineTo(17, 5);
    ctx.lineTo(17, 10);
    ctx.lineTo(5, 8);
    ctx.lineTo(4, 14);
    ctx.lineTo(-4, 14);
    ctx.lineTo(-5, 8);
    ctx.lineTo(-17, 10);
    ctx.lineTo(-17, 5);
    ctx.lineTo(-5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1;
    ctx.stroke();
    // 날개 띠, 조종석
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(-15, 6, 6, 2);
    ctx.fillRect(9, 6, 6, 2);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(0, -4, 2.6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawEnemy(e: Enemy) {
    const ctx = this.ctx;
    const hit = e.flash > 0;
    ctx.save();
    ctx.translate(e.x, e.y);
    const p = this.player;
    const aim = Math.atan2(p.y - e.y, p.x - e.x);

    switch (e.kind) {
      case "drone":
        ctx.rotate(e.t * 4);
        ctx.fillStyle = hit ? "#fff" : "#dc2626";
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(11, 0);
        ctx.lineTo(0, 11);
        ctx.lineTo(-11, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fecaca";
        ctx.fillRect(-3, -3, 6, 6);
        break;
      case "diver":
        ctx.rotate(e.vx || e.vy ? Math.atan2(e.vy, e.vx) - Math.PI / 2 : 0);
        ctx.fillStyle = hit ? "#fff" : "#f97316";
        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.lineTo(12, -10);
        ctx.lineTo(0, -4);
        ctx.lineTo(-12, -10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#7c2d12";
        ctx.fillRect(-2, -2, 4, 8);
        break;
      case "gunship":
        ctx.fillStyle = hit ? "#fff" : "#7c3aed";
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#c4b5fd";
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4c1d95";
        ctx.fillRect(-24, -3, 48, 6);
        break;
      case "turret":
        ctx.fillStyle = "#57534e";
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hit ? "#fff" : "#a8a29e";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(aim);
        ctx.fillStyle = "#292524";
        ctx.fillRect(0, -2, 13, 4);
        break;
      case "tank":
        ctx.fillStyle = "#3f3f2e";
        ctx.fillRect(-12, -10, 24, 20);
        ctx.fillStyle = hit ? "#fff" : "#6b7236";
        ctx.fillRect(-9, -8, 18, 16);
        ctx.rotate(aim);
        ctx.fillStyle = "#2f3320";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(0, -1.5, 13, 3);
        break;
      case "bunker":
        ctx.fillStyle = "#6b7280";
        ctx.fillRect(-16, -16, 32, 32);
        ctx.fillStyle = hit ? "#fff" : "#9ca3af";
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-16, -16, 6, 6);
        ctx.fillRect(10, 10, 6, 6);
        break;
      case "citadel": {
        ctx.fillStyle = "#4b5563";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          ctx.lineTo(Math.cos(a) * 86, Math.sin(a) * 86);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#1f2937";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = "#6b7280";
        ctx.fillRect(-60, -6, 120, 12);
        ctx.fillRect(-6, -60, 12, 120);
        const cores = e.cores ?? [];
        for (const c of cores) {
          ctx.fillStyle = c.alive ? "#111827" : "#292524";
          ctx.beginPath();
          ctx.arc(c.dx, c.dy, 14, 0, Math.PI * 2);
          ctx.fill();
          if (c.alive) {
            ctx.fillStyle = Math.floor(this.time * 4) % 2 ? "#22d3ee" : "#0891b2";
            ctx.beginPath();
            ctx.arc(c.dx, c.dy, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        const exposed = cores.every((c) => !c.alive);
        ctx.fillStyle = hit ? "#fff" : exposed ? (Math.floor(this.time * 6) % 2 ? "#ef4444" : "#b91c1c") : "#374151";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
