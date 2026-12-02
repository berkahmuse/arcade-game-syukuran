# Self-check — Genteng Panas (@syukuran)

Game: **Genteng Panas** — breakout genteng Indonesia: nampan bambu,
bola bekel, genteng biasa/keras/emas/bara (bara meledak ke tetangga),
power-up Lebar/Ganda/Lambat/Nyawa, kombo x5, 5 gelombang, 3 nyawa.
Entry TERBAIK dari ketiga akun arcade (target top 10).

## Build (sesi batch D, subagent ebc8e4fb)
- Window: kompetisi buka 2026-12-01T20:00:00Z, deadline 2026-12-02T20:00:00Z.
  Build mulai 2 Des 2026 ~09:00 WIB (in-window).
- Anchor init: makefun anchor dca4da3d, drand round 34451361 (freshness.json,
  sebelum write pertama builder awal). Drand round 6691344 dikutip sebelum
  write pertama sesi batch D.
- Semua source game ditulis fresh di sesi ini (tidak ada copy dari starter
  maupun dari repo akun lain). `vendor/makefun-game.ts` = salinan kit (sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129, sama dengan
  kit.json). `main.ts` ditulis sendiri, BEDA dari starter.
- owner.json manual (makefun init TIDAK dijalankan builder awal) — wallet
  xbSnHDzJbEHX7tBx34BZ8HjJ2PVgVnMq6HEKaYGTS4j, sama seperti pitch-syukuran
  yang lolos submit API.
- Kredensial: submit HANYA via API helper (submit_entry.py + venv python).
  Keypair: ~/workspace/solana-syukuran-wallet/keypair.json.
- Dev server port 8093.

## Checks
- Logic headless (`node /tmp/test-genteng.mjs`): 40/40 PASS.
  - start → 3 nyawa, skor 0, gelombang 1, 45 genteng; launch → bola ke atas.
  - dinding pantul, genteng biasa pecah +skor, bara meledak ke tetangga,
    nampan pantul + reset kombo, bola jatuh −1 nyawa + serve ulang,
    3x jatuh → GAME OVER; semua power-up berfungsi; sapu gelombang →
    bonus +200 + gelombang naik.
  - 4 scene DETERMINISTIK (2x run identik): start skor 0; play skor 260
    (17 genteng, kombo x4); power skor 110 (11 genteng, 2 power-up, LAMBAT
    aktif); end GAME OVER skor 190 (16 genteng, mati jujur < 300 dtk).
  - 60 dtk free-play acak: tidak NaN.
- Screenshots: 4 JPEG 1280×720 (38–61 KiB, < 256 KiB), render asli headless
  Chrome dari `http://localhost:8093`, dicek visual:
  1-play (cover: HUD lengkap + KOMBO x4 + genteng bolong), 2-title,
  3-power (LAMBAT 10 dtk aktif), 4-end (GAME OVER + SKOR AKHIR 000190 +
  TEKAN R UNTUK MAIN LAGI).
- `main.ts` 2x run: RUNS BYTE-IDENTICAL (`diff -r` bersih). Dossier < 1,5 MiB.
- Referensi: tidak ada URL http(s) eksternal / fetch / eval / cookie /
  service worker di `game/` (hanya localStorage untuk best score).
- Badge: kompetisi + rank + reward (curl HTTP 200, segmen berkahmuse/).
- About GitHub: homepage https://make.fun/c/best-arcade-game-20261201-2000,
  topic `makefun` (diatur setelah repo dibuat).
- Repo GitHub: https://github.com/berkahmuse/arcade-game-syukuran (public),
  dibuat setelah kompetisi buka.

## Perbaikan selama build
- Autopilot bola lurus: paddle yang mengikuti bola persis mengirim bola
  lurus ke atas kolom yang sama selamanya (5 genteng/30 dtk). Diperbaiki
  dengan wobble ±48 px yang bergantian tiap 2 detik → 17 genteng/30 dtk.
- Shot power: hanya terima tangkapan setelah 20 dtk supaya frame mid-game.
- Bulan menutupi teks GELOMBANG di HUD → dipindah ke mid-field (860,330).
- Satu exec `ls -laR` di repo ini kena execution-risk flag (output memuat
  `.git/hooks`); dicatat, retry perintah sempit setelah jeda TIDAK kena flag.
