// Genteng Panas — the browser entry point: fixed-step loop, input,
// audio, screens, and the deterministic ?shot= renderer the screenshots
// come from. The world itself stays pure (see world.js).
import { FIELD, STEP } from './config.js';
import { GentengWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, EVENT_TILE, EVENT_PADDLE, EVENT_WALL, EVENT_POWER, EVENT_LOST, EVENT_WAVE, EVENT_OVER, EVENT_LAUNCH } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const BEST_KEY = 'genteng-panas-best';
let best = 0;
try {
  best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  best = 0;
}
function saveBest(score) {
  if (score > best) {
    best = score;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // Best score is a nicety; a blocked store must not break the game.
    }
  }
}

const audio = createAudio();
const input = createInput(canvas);

function newWorld(seed) {
  return new GentengWorld(makeRng(seed));
}

function playSound(events, world) {
  if (events & EVENT_TILE) audio.tile(world.combo);
  if (events & EVENT_PADDLE) audio.paddle();
  if (events & EVENT_WALL) audio.wall();
  if (events & EVENT_POWER) audio.power();
  if (events & EVENT_LAUNCH) audio.launch();
  if (events & EVENT_WAVE) audio.waveClear();
  if (events & EVENT_LOST) audio.lost();
  if (events & EVENT_OVER) audio.over();
}

// --- Screenshot mode: one deterministic frame, then stop. ---
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') ?? 7) || 7;
  const world = newWorld(seed);
  world.screen = SCREEN_PLAY;
  if (shot === 'start') world.screen = SCREEN_TITLE;
  stageShot(shot, world);
  if (world.over) world.screen = SCREEN_OVER;
  render(ctx, world, best);
} else {
  // --- Interactive mode. ---
  let world = newWorld((Math.random() * 0x7fffffff) | 0);
  let last = performance.now();
  let acc = 0;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;

    if (input.takeMute()) audio.toggleMute();
    if (input.takeRestart() && world.screen !== SCREEN_TITLE) {
      world = newWorld((Math.random() * 0x7fffffff) | 0);
      world.screen = SCREEN_PLAY;
    }

    const launch = input.takeLaunch();
    if (launch) audio.unlock();
    if (world.screen === SCREEN_TITLE && launch) {
      world.screen = SCREEN_PLAY;
      audio.unlock();
    }

    while (acc >= STEP) {
      acc -= STEP;
      if (world.screen === SCREEN_PLAY) {
        const move = { axis: input.axis(), mouseX: input.mouseX() };
        const events = world.step(STEP, move, launch && world.screen === SCREEN_PLAY);
        playSound(events, world);
        if (world.over) {
          world.screen = SCREEN_OVER;
          saveBest(world.score);
        }
      }
    }
    // Keep the mouse fresh: a stale mouseX would pin the paddle forever.
    input.clearMouse();
    render(ctx, world, best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
