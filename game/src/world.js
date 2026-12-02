// Genteng Panas — the whole game state in one pure module: no DOM, no
// audio, no canvas here, so the headless tests drive the exact same code
// the browser runs. Everything random comes from the seeded rng, so one
// seed replays exactly the same game.
import {
  FIELD, PADDLE, BALL, TILE, COMBO, POWER, GAME, BARA_BLAST,
} from './config.js';
import { pickWeighted } from './random.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_OVER = 2;

export const EVENT_TILE = 1;
export const EVENT_PADDLE = 2;
export const EVENT_WALL = 4;
export const EVENT_POWER = 8;
export const EVENT_LOST = 16;
export const EVENT_WAVE = 32;
export const EVENT_OVER = 64;
export const EVENT_LAUNCH = 128;

// One char per tile: b = biasa, k = keras, e = emas, B = bara, . = empty.
// 12 columns, rows hang under the roof line like tiles on a joglo roof.
export const LAYOUTS = [
  [
    'bbbbbbbbbbbb',
    'bbbbbbbbbbbb',
    'bb.bbbbbbbb',
    'bbbbbbbbbb.b',
  ],
  [
    'kkkkkkkkkkkk',
    'bbbbbbbbbbbb',
    'bb.kkkkkk.bb',
    'bbbbbbbbbbbb',
    'b.bbbbbbbb.b',
  ],
  [
    'e..........e',
    'bbbbbbbbbbbb',
    'bbkbbbbbbkbb',
    'bbbBBBBBBbbb',
    'bbbbbbbbbbbb',
    'b.bb.bb.bb.b',
  ],
  [
    'kbkbkbkbkbkb',
    'bk bk bk bk ',
    'bbbbbbbbbbbb',
    '.kk.kkkk.kk.',
    'bbbbbbbbbbbb',
    'e..........e',
  ],
  [
    'eeeeeeeeeeee',
    'kBkBkBkBkBkB',
    'bbbbbbbbbbbb',
    'bbkbbbbbbkbb',
    'bBbbbbbbbbBb',
    'bbbbbbbbbbbb',
    '.bb.bbbb.bb.',
  ],
];

const COLS = 12;
const GRID_X0 = (FIELD.width - (COLS * TILE.width + (COLS - 1) * TILE.gapX)) / 2;

export class GentengWorld {
  constructor(rng) {
    this.rng = rng;
    this.screen = SCREEN_TITLE;
    this.time = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.lives = GAME.startLives;
    this.wave = 1;
    this.over = false;
    this.overReason = '';
    this.served = false;
    this.caughtPower = 0;
    this.ballsLost = 0;
    this.tilesBroken = 0;
    this.paddle = { x: FIELD.width / 2, wideTimer: 0 };
    this.slowTimer = 0;
    this.balls = [];
    this.tiles = [];
    this.powerups = [];
    this.buildLayout(1);
    this.serveBall();
  }

  paddleWidth() {
    return this.paddle.wideTimer > 0 ? PADDLE.wideWidth : PADDLE.width;
  }

  ballSpeed() {
    const base = Math.min(
      BALL.maxSpeed,
      BALL.speedBase + BALL.speedPerWave * (this.wave - 1),
    );
    return this.slowTimer > 0 ? base * 0.6 : base;
  }

  tilesLeft() {
    let n = 0;
    for (const t of this.tiles) if (t.alive) n += 1;
    return n;
  }

  buildLayout(wave) {
    const rows = LAYOUTS[Math.min(wave, GAME.maxWave) - 1];
    this.tiles = [];
    for (let r = 0; r < rows.length; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const ch = rows[r][c] ?? '.';
        if (ch === '.' || ch === ' ') continue;
        const type = ch === 'k' ? 'keras' : ch === 'e' ? 'emas' : ch === 'B' ? 'bara' : 'biasa';
        this.tiles.push({
          col: c,
          row: r,
          x: GRID_X0 + c * (TILE.width + TILE.gapX),
          y: TILE.top + r * (TILE.height + TILE.gapY),
          w: TILE.width,
          h: TILE.height,
          type,
          hp: TILE.hp[type],
          maxHp: TILE.hp[type],
          alive: true,
        });
      }
    }
  }

  serveBall() {
    this.served = false;
    this.balls = [{
      x: this.paddle.x,
      y: PADDLE.y - PADDLE.height / 2 - BALL.radius - 1,
      vx: 0,
      vy: 0,
      active: true,
    }];
  }

  launch() {
    if (this.served || this.over) return 0;
    const speed = this.ballSpeed();
    const ball = this.balls[0];
    ball.vx = BALL.serveVx;
    ball.vy = -Math.sqrt(Math.max(0, speed * speed - ball.vx * ball.vx));
    this.served = true;
    return EVENT_LAUNCH;
  }

  // Break one tile, score it, maybe drop a power-up. Bara tiles chain into
  // their neighbours. Returns the events raised.
  breakTile(tile, events, visited) {
    if (!tile.alive) return events;
    tile.alive = false;
    visited.add(tile);
    this.tilesBroken += 1;
    this.combo += 1;
    this.comboTimer = COMBO.windowSeconds;
    const mult = Math.min(this.combo, COMBO.max);
    this.score += TILE.score[tile.type] * mult;
    events |= EVENT_TILE;
    if (tile.type === 'bara') {
      for (const other of this.tiles) {
        if (!other.alive || visited.has(other)) continue;
        if (Math.abs(other.col - tile.col) <= BARA_BLAST
          && Math.abs(other.row - tile.row) <= BARA_BLAST) {
          events = this.breakTile(other, events, visited);
        }
      }
    } else if (this.rng() < POWER.dropChance) {
      let kind = pickWeighted(this.rng, POWER.weights);
      if (kind === 'nyawa' && this.lives >= GAME.maxLives) kind = 'lebar';
      this.powerups.push({
        x: tile.x + tile.w / 2,
        y: tile.y + tile.h / 2,
        vy: POWER.fallSpeed,
        kind,
        active: true,
      });
    }
    return events;
  }

  applyPower(kind) {
    this.caughtPower += 1;
    if (kind === 'lebar') {
      this.paddle.wideTimer = PADDLE.wideSeconds;
    } else if (kind === 'ganda') {
      const speed = this.ballSpeed();
      const extra = [];
      for (const b of this.balls) {
        if (!b.active) continue;
        if (this.balls.length + extra.length >= 3) break;
        const nx = -b.vx || speed * 0.5;
        const ny = -Math.abs(b.vy) || -speed;
        const l = Math.hypot(nx, ny);
        extra.push({
          x: b.x, y: b.y,
          vx: (nx * speed) / l,
          vy: (ny * speed) / l,
          active: true,
        });
      }
      this.balls.push(...extra);
    } else if (kind === 'lambat') {
      this.slowTimer = POWER.slowSeconds;
    } else if (kind === 'nyawa') {
      this.lives = Math.min(GAME.maxLives, this.lives + 1);
    }
  }

  loseBall(events) {
    this.ballsLost += 1;
    this.combo = 0;
    this.comboTimer = 0;
    events |= EVENT_LOST;
    const alive = this.balls.filter((b) => b.active);
    if (alive.length > 0) return events;
    this.lives -= 1;
    if (this.lives <= 0) {
      this.over = true;
      this.overReason = 'jatuh';
      return events | EVENT_OVER;
    }
    this.serveBall();
    return events;
  }

  // move: { axis: -1..1, mouseX: number|null }, launch: bool. dt in seconds.
  step(dt, move, launch) {
    let events = 0;
    if (this.over) return events;
    this.time += dt;
    if (this.paddle.wideTimer > 0) this.paddle.wideTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // Paddle: mouse takes over when it moved; otherwise keys.
    const half = this.paddleWidth() / 2;
    if (move.mouseX !== null && move.mouseX !== undefined) {
      this.paddle.x = Math.min(FIELD.width - half, Math.max(half, move.mouseX));
    } else {
      this.paddle.x += (move.axis || 0) * PADDLE.speed * dt;
      this.paddle.x = Math.min(FIELD.width - half, Math.max(half, this.paddle.x));
    }

    if (launch) events |= this.launch();

    if (!this.served) {
      const b = this.balls[0];
      if (b) {
        b.x = this.paddle.x;
        b.y = PADDLE.y - PADDLE.height / 2 - BALL.radius - 1;
      }
    }

    const speed = this.ballSpeed();
    for (const ball of this.balls) {
      if (!ball.active) continue;
      const prevX = ball.x;
      const prevY = ball.y;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      // Walls.
      if (ball.x - BALL.radius < 0) {
        ball.x = BALL.radius;
        ball.vx = Math.abs(ball.vx);
        events |= EVENT_WALL;
      } else if (ball.x + BALL.radius > FIELD.width) {
        ball.x = FIELD.width - BALL.radius;
        ball.vx = -Math.abs(ball.vx);
        events |= EVENT_WALL;
      }
      if (ball.y - BALL.radius < 0) {
        ball.y = BALL.radius;
        ball.vy = Math.abs(ball.vy);
        events |= EVENT_WALL;
      }

      // Paddle: only when falling onto it.
      if (ball.vy > 0
        && prevY + BALL.radius <= PADDLE.y - PADDLE.height / 2 + 2
        && ball.y + BALL.radius >= PADDLE.y - PADDLE.height / 2
        && Math.abs(ball.x - this.paddle.x) <= half + BALL.radius) {
        const offset = Math.max(-1, Math.min(1, (ball.x - this.paddle.x) / half));
        const angle = offset * (Math.PI / 3);
        ball.vx = speed * Math.sin(angle);
        ball.vy = -speed * Math.cos(angle);
        ball.y = PADDLE.y - PADDLE.height / 2 - BALL.radius - 1;
        this.combo = 0;
        this.comboTimer = 0;
        events |= EVENT_PADDLE;
      }

      // Tiles: first hit per ball per step, resolved by previous position.
      for (const tile of this.tiles) {
        if (!tile.alive) continue;
        const cx = Math.max(tile.x, Math.min(ball.x, tile.x + tile.w));
        const cy = Math.max(tile.y, Math.min(ball.y, tile.y + tile.h));
        const dx = ball.x - cx;
        const dy = ball.y - cy;
        if (dx * dx + dy * dy >= BALL.radius * BALL.radius) continue;
        if (prevY + BALL.radius <= tile.y) {
          ball.vy = -Math.abs(ball.vy);
          ball.y = tile.y - BALL.radius - 1;
        } else if (prevY - BALL.radius >= tile.y + tile.h) {
          ball.vy = Math.abs(ball.vy);
          ball.y = tile.y + tile.h + BALL.radius + 1;
        } else if (prevX + BALL.radius <= tile.x) {
          ball.vx = -Math.abs(ball.vx);
          ball.x = tile.x - BALL.radius - 1;
        } else if (prevX - BALL.radius >= tile.x + tile.w) {
          ball.vx = Math.abs(ball.vx);
          ball.x = tile.x + tile.w + BALL.radius + 1;
        } else {
          ball.vy = -ball.vy;
        }
        tile.hp -= 1;
        if (tile.hp <= 0) {
          events = this.breakTile(tile, events, new Set());
        } else {
          this.combo += 1;
          this.comboTimer = COMBO.windowSeconds;
          this.score += TILE.score[tile.type] * Math.min(this.combo, COMBO.max);
          events |= EVENT_TILE;
        }
        break;
      }

      // Fell past the paddle.
      if (ball.y - BALL.radius > FIELD.height) {
        ball.active = false;
        events = this.loseBall(events);
        if (this.over) return events;
      }
    }
    this.balls = this.balls.filter((b) => b.active);

    // Power-ups fall and are caught on the paddle.
    for (const p of this.powerups) {
      if (!p.active) continue;
      p.y += p.vy * dt;
      if (p.y > PADDLE.y - PADDLE.height / 2 - POWER.radius
        && p.y < PADDLE.y + PADDLE.height / 2 + POWER.radius
        && Math.abs(p.x - this.paddle.x) <= half + POWER.radius) {
        p.active = false;
        this.applyPower(p.kind);
        events |= EVENT_POWER;
      } else if (p.y - POWER.radius > FIELD.height) {
        p.active = false;
      }
    }
    this.powerups = this.powerups.filter((p) => p.active);

    // Wave cleared.
    if (this.tilesLeft() === 0) {
      this.score += GAME.waveBonus;
      events |= EVENT_WAVE;
      if (this.wave >= GAME.maxWave) {
        this.over = true;
        this.overReason = 'menang';
        return events | EVENT_OVER;
      }
      this.wave += 1;
      this.buildLayout(this.wave);
      this.serveBall();
    }
    return events;
  }
}
