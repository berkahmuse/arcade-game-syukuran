# Genteng Panas

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/berkahmuse/arcade-game-syukuran/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/berkahmuse/arcade-game-syukuran/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

**Genteng Panas** — breakout Indonesia: pantulkan bola bekel dengan
nampan bambu dan pecahkan genteng atap sebelum bola jatuh. Genteng biasa,
keras, emas, dan bara yang meledak; power-up jatuh dari genteng yang
pecah; kombo sampai x5; 5 gelombang; 3 nyawa.

## Cara main

- **Gerak nampan:** mouse / tombol panah / A-D
- **Luncurkan bola:** SPASI / klik — **Main lagi:** R setelah game over

## Genteng

| Jenis | Pukulan | Skor | Istimewa |
|-------|---------|------|----------|
| Biasa (terakota) | 1 | 10 | — |
| Keras (abu gelap) | 2 | 15 | retak dulu sebelum pecah |
| Emas | 3 | 50 | — |
| Bara (merah menyala) | 1 | 25 | meledak, pecahkan genteng tetangga |

## Power-up (jatuh dari genteng yang pecah)

- **L** Lebar — nampan lebih lebar 12 detik
- **G** Ganda — bola jadi dua (maks 3)
- **S** Lambat — bola melambat 10 detik
- **+** Nyawa — +1 nyawa (maks 5)

Selesaikan satu gelombang: bonus +200. Pecahkan semua genteng gelombang
ke-5 untuk MENANG.

## Jalankan lokal

```sh
node serve.ts
# buka http://localhost:8093
```

Game ini file statis murni: tanpa build step, tanpa network request, tanpa
library eksternal. Semua kode di `game/src/` ditulis untuk kompetisi ini.
Suara disintesis dengan WebAudio (tanpa file audio).

## Entri make.fun

Kompetisi: [Make the best arcade game](https://make.fun/c/best-arcade-game-20261201-2000)
(`best-arcade-game-20261201-2000`). `main.ts` menyalin `game/` dan
`screenshots/` ke `/output` dan menulis `dossier.json` dengan library
`vendor/makefun-game.ts` dari kit.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
