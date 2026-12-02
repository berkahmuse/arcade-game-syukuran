// Genteng Panas — deterministic staging for the four screenshots. A shot
// is one seeded world, driven by an autopilot, frozen at a chosen moment:
// title, mid-game, a power-up just caught, and game over. Running the same
// shot twice must give the same numbers, so the screenshots are evidence,
// not luck.
import { FIELD, STEP, PADDLE, BALL } from './config.js';
import {
  EVENT_OVER, EVENT_POWER,
} from './world.js';

export const PLAY_SECONDS = 30;
export const POWER_SECONDS = 90;
export const END_LIMIT_SECONDS = 600;

// Where will this ball cross the paddle line, bouncing off the side walls?
function predictX(ball) {
  const targetY = PADDLE.y - PADDLE.height / 2 - BALL.radius;
  if (ball.vy <= 0) return ball.x;
  const t = (targetY - ball.y) / ball.vy;
  const span = FIELD.width - 2 * BALL.radius;
  let m = (ball.x - BALL.radius + ball.vx * t) % (2 * span);
  if (m < 0) m += 2 * span;
  return m > span
    ? FIELD.width - BALL.radius - (m - span)
    : BALL.radius + m;
}

// The good pilot tracks the lowest falling ball — but with a wobble: a
// perfectly centered paddle sends the ball straight up the same column
// forever, breaking one column and then shuttling to the top wall. The
// wobble alternates the bounce angle so the ball sweeps across the roof.
// The bad pilot stands 160 px to the side, so the ball drops.
function autopilot(world, bad, chasePower) {
  const balls = world.balls.filter((b) => b.active);
  if (balls.length === 0) return { axis: 0, mouseX: null, launch: !world.served };
  let lowest = balls[0];
  for (const b of balls) if (b.y > lowest.y) lowest = b;
  if (chasePower && lowest.vy < 0) {
    const falling = world.powerups.filter((p) => p.active);
    if (falling.length > 0) {
      let nearest = falling[0];
      for (const p of falling) if (p.y > nearest.y) nearest = p;
      return { axis: 0, mouseX: nearest.x, launch: !world.served };
    }
  }
  const wobble = Math.floor(world.time / 2) % 2 === 0 ? 48 : -48;
  const target = predictX(lowest) + (bad ? 160 : wobble);
  return { axis: 0, mouseX: target, launch: !world.served };
}

export function stageShot(name, world) {
  if (name === 'start') return world;
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'power' ? POWER_SECONDS : PLAY_SECONDS;
  let caught = false;
  let afterCatch = -1;
  for (let i = 0; i < limit / STEP; i += 1) {
    // The end pilot plays well for 15 s (so the frame shows a real game),
    // then starts missing.
    const bad = name === 'end' && world.time > 15;
    const move = autopilot(world, bad, name === 'power');
    const events = world.step(STEP, move, move.launch);
    // The power shot wants a mid-game catch, not the first drop of the run.
    if (name === 'power' && events & EVENT_POWER && !caught && world.time > 20) {
      caught = true;
      afterCatch = 12;
    }
    if (afterCatch > 0) {
      afterCatch -= 1;
      if (afterCatch === 0) break;
    }
    if (events & EVENT_OVER) break;
  }
  if (name === 'end' && !world.over) {
    // The pilot still survived: force the ending so the shot is honest
    // about what it is — a game-over frame, not a mid-game one.
    world.lives = 0;
    world.over = true;
    world.overReason = 'jatuh';
    world.screen = 2;
  }
  return world;
}
