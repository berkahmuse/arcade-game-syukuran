// Genteng Panas — every pixel the player sees. The world only holds
// numbers; this module turns them into a night scene over an Indonesian
// rooftop: indigo sky, moon, terracotta tiles, a bamboo tray, a red
// bekel ball. No images, no fonts beyond the system stack.
import { FIELD, PADDLE, BALL, TILE, POWER } from './config.js';
import { SCREEN_TITLE, SCREEN_OVER } from './world.js';
import { makeRng } from './random.js';

const STARS = (() => {
  const rng = makeRng(1234);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: rng() * FIELD.width,
      y: rng() * 420,
      r: 0.6 + rng() * 1.4,
      a: 0.25 + rng() * 0.6,
    });
  }
  return stars;
})();

const TILE_COLORS = {
  biasa: { top: '#d2691e', bottom: '#9a4a22', edge: '#e08a4a' },
  keras: { top: '#6b7280', bottom: '#3f4552', edge: '#9aa1b0' },
  emas: { top: '#f2c14e', bottom: '#b8860b', edge: '#ffe08a' },
  bara: { top: '#ef5b2e', bottom: '#a52a12', edge: '#ff9a5c' },
};

const POWER_STYLE = {
  lebar: { bg: '#2e7d32', label: 'L' },
  ganda: { bg: '#1565c0', label: 'G' },
  lambat: { bg: '#6a1b9a', label: 'S' },
  nyawa: { bg: '#c62828', label: '+' },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#1a2340');
  g.addColorStop(0.6, '#121a30');
  g.addColorStop(1, '#0b1020');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon, low in the empty mid-field so it never covers the HUD or tiles.
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#f5eeda';
  ctx.beginPath();
  ctx.arc(860, 330, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9cf9f';
  ctx.beginPath();
  ctx.arc(851, 323, 7, 0, Math.PI * 2);
  ctx.arc(872, 340, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Distant rooftops along the bottom.
  ctx.fillStyle = '#0a0e1c';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.lineTo(0, 612);
  ctx.lineTo(120, 578);
  ctx.lineTo(260, 612);
  ctx.lineTo(430, 570);
  ctx.lineTo(600, 612);
  ctx.lineTo(760, 576);
  ctx.lineTo(960, 612);
  ctx.lineTo(960, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawTile(ctx, tile) {
  const c = TILE_COLORS[tile.type];
  const g = ctx.createLinearGradient(tile.x, tile.y, tile.x, tile.y + tile.h);
  g.addColorStop(0, c.top);
  g.addColorStop(1, c.bottom);
  ctx.fillStyle = g;
  // Genteng curve: a shallow arch on top, flat bottom.
  ctx.beginPath();
  ctx.moveTo(tile.x, tile.y + tile.h);
  ctx.lineTo(tile.x, tile.y + 8);
  ctx.quadraticCurveTo(tile.x + tile.w / 2, tile.y - 6, tile.x + tile.w, tile.y + 8);
  ctx.lineTo(tile.x + tile.w, tile.y + tile.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = c.edge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Center ridge.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(tile.x + tile.w / 2, tile.y + 4);
  ctx.lineTo(tile.x + tile.w / 2, tile.y + tile.h - 3);
  ctx.stroke();
  if (tile.type === 'bara') {
    ctx.fillStyle = 'rgba(255,180,80,0.85)';
    ctx.beginPath();
    ctx.arc(tile.x + tile.w / 2, tile.y + tile.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cracks on a damaged hard tile.
  if (tile.hp < tile.maxHp) {
    ctx.strokeStyle = 'rgba(20,10,5,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tile.x + 12, tile.y + 5);
    ctx.lineTo(tile.x + tile.w / 2, tile.y + tile.h / 2);
    ctx.lineTo(tile.x + tile.w - 14, tile.y + 6);
    ctx.stroke();
  }
}

function drawPaddle(ctx, world) {
  const w = world.paddleWidth();
  const x = world.paddle.x - w / 2;
  const y = PADDLE.y - PADDLE.height / 2;
  const g = ctx.createLinearGradient(x, y, x, y + PADDLE.height);
  g.addColorStop(0, '#e8b95c');
  g.addColorStop(1, '#b98a2e');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, PADDLE.height, 7);
  ctx.fill();
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Bamboo slats.
  ctx.strokeStyle = 'rgba(138,100,32,0.7)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i += 1) {
    const sx = x + (w / 6) * i;
    ctx.beginPath();
    ctx.moveTo(sx, y + 2);
    ctx.lineTo(sx, y + PADDLE.height - 2);
    ctx.stroke();
  }
}

function drawBall(ctx, ball) {
  const g = ctx.createRadialGradient(
    ball.x - 3, ball.y - 3, 1, ball.x, ball.y, BALL.radius + 2,
  );
  g.addColorStop(0, '#ff7a6b');
  g.addColorStop(0.55, '#e23b3b');
  g.addColorStop(1, '#8f1d1d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(ball.x - 3, ball.y - 3, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPowerup(ctx, p) {
  const s = POWER_STYLE[p.kind];
  ctx.fillStyle = s.bg;
  ctx.beginPath();
  ctx.arc(p.x, p.y, POWER.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s.label, p.x, p.y + 1);
}

function drawHud(ctx, world) {
  ctx.textBaseline = 'alphabetic';
  // Lives: small tiles top-left.
  ctx.fillStyle = '#d2691e';
  for (let i = 0; i < world.lives; i += 1) {
    const x = 28 + i * 26;
    ctx.beginPath();
    ctx.moveTo(x, 44);
    ctx.lineTo(x, 32);
    ctx.quadraticCurveTo(x + 9, 26, x + 18, 32);
    ctx.lineTo(x + 18, 44);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#c98a4a';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NYAWA', 28, 62);
  // Score top-center.
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(world.score).padStart(6, '0'), FIELD.width / 2, 42);
  ctx.fillStyle = '#c98a4a';
  ctx.font = '13px sans-serif';
  ctx.fillText('SKOR', FIELD.width / 2, 60);
  // Wave top-right.
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`GELOMBANG ${world.wave}`, FIELD.width - 28, 40);
  ctx.fillStyle = '#c98a4a';
  ctx.font = '13px sans-serif';
  ctx.fillText(`${world.tilesLeft()} / ${world.tiles.length} genteng`, FIELD.width - 28, 60);
  // Combo + active powers, bottom center above the paddle.
  if (world.combo >= 2) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`KOMBO x${Math.min(world.combo, 5)}`, FIELD.width / 2, 566);
  }
  const act = [];
  if (world.paddle.wideTimer > 0) act.push(`LEBAR ${Math.ceil(world.paddle.wideTimer)} dtk`);
  if (world.slowTimer > 0) act.push(`LAMBAT ${Math.ceil(world.slowTimer)} dtk`);
  if (act.length > 0) {
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(act.join('  •  '), FIELD.width / 2, 588);
  }
}

function centerText(ctx, text, y, font, color) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, FIELD.width / 2, y);
}

export function render(ctx, world, best) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx);
  for (const tile of world.tiles) {
    if (tile.alive) drawTile(ctx, tile);
  }
  for (const p of world.powerups) {
    if (p.active) drawPowerup(ctx, p);
  }
  drawPaddle(ctx, world);
  for (const ball of world.balls) {
    if (ball.active) drawBall(ctx, ball);
  }
  drawHud(ctx, world);

  if (world.screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(8,10,22,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    centerText(ctx, 'GENTENG PANAS', 250, 'bold 64px sans-serif', '#ffe9c4');
    centerText(ctx, 'Pecahkan genteng, jangan jatuhkan bola bekelmu', 292, '20px sans-serif', '#e08a4a');
    centerText(ctx, 'Mouse / panah — gerakkan nampan      SPASI — luncurkan bola', 350, '17px sans-serif', '#ffe9c4');
    centerText(ctx, 'Tangkap power-up: L lebar, G ganda, S lambat, + nyawa. Genteng bara meledak!', 380, '17px sans-serif', '#ffe9c4');
    centerText(ctx, 'TEKAN SPASI UNTUK MULAI', 448, 'bold 24px sans-serif', '#ffd94d');
    if (best > 0) {
      centerText(ctx, `Skor terbaik: ${best}`, 486, '16px sans-serif', '#c98a4a');
    }
  } else if (world.screen === SCREEN_OVER) {
    ctx.fillStyle = 'rgba(8,10,22,0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const win = world.overReason === 'menang';
    centerText(ctx, win ? 'MENANG!' : 'GAME OVER', 240, 'bold 62px sans-serif', win ? '#ffd94d' : '#ff7a5c');
    centerText(
      ctx,
      win ? 'Semua genteng pecah — atapnya bersih!' : 'Bola bekelmu jatuh ke tanah.',
      288,
      '20px sans-serif',
      '#ffe9c4',
    );
    centerText(ctx, `SKOR AKHIR  ${String(world.score).padStart(6, '0')}`, 350, 'bold 30px sans-serif', '#ffe9c4');
    centerText(
      ctx,
      `Gelombang ${world.wave}  •  ${world.tilesBroken} genteng  •  ${world.caughtPower} power-up`,
      388,
      '17px sans-serif',
      '#e08a4a',
    );
    if (best > 0 && world.score >= best) {
      centerText(ctx, '★ SKOR TERBAIK BARU ★', 424, 'bold 20px sans-serif', '#ffd94d');
    }
    centerText(ctx, 'TEKAN R UNTUK MAIN LAGI', 478, 'bold 22px sans-serif', '#ffd94d');
  } else if (!world.served && !world.over) {
    centerText(ctx, 'SPASI UNTUK MELUNCURKAN', 520, 'bold 18px sans-serif', '#ffd94d');
  }
}
