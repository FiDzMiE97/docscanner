# DocScanner

Scanner dokumen, buku, IC dan pasport yang berjalan dalam pelayar telefon.

**Buka app:** https://fidzmie97.github.io/docscanner/

## Pasang
- **Android / PC (Chrome atau Edge):** buka alamat di atas dan tekan **Pasang**.
- **iPhone (Safari):** Share > Add to Home Screen.

## Fungsi
- Kesan tepi kertas, luruskan dan buang bayang
- IC depan dan belakang atas satu A4, dengan tanda air
- Tandatangan, teks, pen dan kotak hitam untuk tutup nombor
- Simpan PDF (boleh dikunci kata laluan) atau JPG
- Import PDF, folder, carian dan gabung dokumen

Gambar diproses dan disimpan dalam telefon sahaja. Jangan muat naik imbasan atau IC ke repository ini.

## Kemas kini
Push sahaja, tiada nombor versi untuk dinaikkan. App membanding failnya dengan yang di internet dan menunjukkan **Versi baru sudah sedia**. Kalau butang tak ditekan, versi baru masuk sendiri bila app dibuka semula. Semak sendiri: menu ⋯ > Semak versi baru. Fail baru yang app perlukan mesti ditambah dalam `F` di `sw.js`.

## Stress test
Buka https://fidzmie97.github.io/docscanner/ujian.html di telefon, pilih tahap dan tekan **Mula ujian**. Ia guna dokumen tiruan dan simpanan berasingan, jadi imbasan sebenar tidak disentuh. Selepas `index.html` diubah, jalankan `node bina-ujian.mjs . .`.

## Ukur kesan tepi
`node ukur-tepi.mjs` melukis ratusan gambar tiruan (kertas melengkung, terpotong, putih atas putih dan lain-lain) dan mengira berapa yang dikesan tepat. Jalankan sebelum dan selepas mengubah `core.js`. `node ukur-warna.mjs` pula mengukur sama ada penapis Buang bayang mengekalkan warna gambar dan cop.

PDF.js oleh Mozilla, lesen Apache 2.0 (`PDFJS-LICENSE.txt`).
