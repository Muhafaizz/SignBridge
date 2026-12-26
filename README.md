<div align="center">

# SignBridge

**Latihan bentuk tangan BISINDO untuk pemula.** Amati skema jari, cocokkan dengan rujukan, lalu coba sendiri.

[![Tes Windows dan Linux](https://github.com/Muhafaizz/SignBridge/actions/workflows/tests.yml/badge.svg)](https://github.com/Muhafaizz/SignBridge/actions/workflows/tests.yml)
![Materi](https://img.shields.io/badge/16-panduan_visual-14634f)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hand_Landmarker-a4552d)

[**Unduh ZIP**](https://github.com/Muhafaizz/SignBridge/archive/refs/heads/main.zip) · [**Video panduan · 45 detik**](https://github.com/Muhafaizz/SignBridge/raw/refs/heads/main/docs/panduan.mp4) · [Cara pakai](#cara-pakai) · [Pengujian](#pengujian)

[![Latihan huruf L dengan dua langkah dan daftar 16 isyarat](docs/overview.png)](docs/panduan.mp4)

</div>

Latihan dasar BISINDO dengan 16 panduan visual, kuis, dan umpan balik pola jari dari kamera atau foto. MediaPipe memproses gambar langsung di browser.

## Mulai dari dua bentuk yang mirip

Ekstrak seluruh ZIP dan buka **index.html** di Chrome atau Edge. Pilih **A**, lalu **W**. Keduanya menggunakan ibu jari dan telunjuk dua tangan. Perhatikan bagaimana posisi ujung telunjuk berubah. Contoh ini menunjukkan mengapa pola jari saja belum cukup untuk mengenali sebuah isyarat.

> Prototipe ini membantu latihan bentuk tangan dasar. Belum ada validasi dari pengajar Tuli. Gunakan bersama rujukan dan pembelajaran langsung dari komunitas Tuli. SignBridge tidak menerjemahkan kalimat atau menilai kefasihan.

## Cara pakai

| 1 · Pilih materi | 2 · Latihan kamera atau foto |
| --- | --- |
| [![Kamus huruf](docs/library.png)](docs/library.png) | [![Tampilan sebelum mengaktifkan kamera](docs/practice.png)](docs/practice.png) |
| Pilih **Kamus → Huruf** atau **Angka**. Baca petunjuk, periksa foto rujukan, lalu pilih **Tandai dicoba** untuk mencatat latihan mandiri. | Pilih **Coba kamera → Aktifkan kamera**. Izinkan akses, pastikan semua jari terlihat dan tahan pola selama 1,2 detik. Alternatifnya, pilih **Pilih foto**. |

**3 · Uji ingatan.** Kuis memuat 16 soal acak dengan empat pilihan. Baca pembahasan untuk setiap jawaban. **Progres** memisahkan latihan mandiri, kecocokan pola kamera, dan skor kuis terbaik. Foto tunggal tidak menambah skor kamera.

**4 · Kelola privasi.** Gambar diproses di perangkat. Kamera dihentikan saat latihan ditutup, tab disembunyikan, atau pola berhasil ditahan. Jika tersedia, penyimpanan lokal hanya mencatat kemajuan dan skor terbaik. Pilih **Progres → Hapus progres** untuk mengulang.

<details><summary>Lihat contoh kuis dan pembahasannya</summary>

![Kuis angka dengan jawaban dan pembahasan](docs/quiz.png)

</details>

## Cakupan dan cara kerja

- **Materi** meliputi huruf A, H, I, L, V, W dan angka 1–10. Skema SVG buatan sendiri menyederhanakan bentuk jari. Jarak, arah telapak dan titik pertemuan jari perlu dibandingkan dengan foto rujukan.
- **Deteksi** menggunakan [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) untuk memperkirakan 21 titik pada masing-masing tangan. Aturan jarak relatif menentukan apakah setiap jari terbuka atau terlipat. Hasil dibandingkan dengan target yang dipilih, termasuk kemungkinan urutan tangan terbalik.
- **Batasan**. Pemeriksaan otomatis belum menilai ekspresi, gerakan, orientasi atau hubungan antartangan. Huruf A dan W serta V dan angka 2 dapat menghasilkan pola yang sama. Tangan bertumpuk, pencahayaan buruk, dan sudut kamera dapat menyebabkan kesalahan.
- **Koneksi**. Materi, kuis, dan latihan mandiri bisa dibuka offline. Mode foto atau kamera memuat pustaka dan model dari jsDelivr dan Google. Gunakan JPG, PNG atau WebP hingga 10 MB. Jika kamera dibatasi saat membuka file, jalankan `python -m http.server 8000 --bind 127.0.0.1` di folder proyek lalu buka [localhost](http://127.0.0.1:8000/). Aktifkan WebGL dan periksa izin kamera.

## Sumber materi

- Rapisa dkk., Universitas Lambung Mangkurat (2020), [Gambar 2.1 dan 2.2, halaman cetak 13–14](https://plb.ulm.ac.id/id/wp-content/uploads/2022/10/3.-SIBI-DAN-BISINDO-KEPADA-MASYARAKAT-DENGAR.pdf#page=16). Gambar asli menjadi acuan posisi, tidak dibundel di aplikasi.
- [Pusbisindo](https://www.pusbisindo.org/) menjelaskan variasi daerah serta peran ekspresi dan bahasa tubuh dalam BISINDO. Pelajari penggunaan setempat bersama pengajar Tuli.

## Pengujian

[Hasil uji aplikasi dan model](https://github.com/Muhafaizz/SignBridge/actions/runs/51935133734) · [Riwayat pengujian](https://github.com/Muhafaizz/SignBridge/actions)

Delapan tes inti memakai data titik sintetis untuk memeriksa pola, pencerminan, urutan dua tangan, durasi stabil, kuis, dan statistik. Tes browser offline di Chrome dan Edge pada Windows Server 2022/2025 serta Chrome di Ubuntu memeriksa navigasi, kuis lengkap, penolakan izin kamera, reset dan lebar layar 320–1.366 piksel.

Di Chromium lokal, model MediaPipe sungguhan mendeteksi pola V pada [foto contoh MediaPipe](https://storage.googleapis.com/mediapipe-assets/victory.jpg). Pengujian kamera virtual dengan foto berulang juga memeriksa pencatatan progres dan penghentian kamera. Satu contoh belum mengukur tingkat akurasi lintas pengguna atau kamera fisik. Foto uji disembunyikan dalam video panduan.

Di Windows Server 2025, Chrome juga lulus uji versi satu file dan uji model dengan data publik. Pengujian ini tidak mencakup Windows 10 dan 11 desktop.

### Menjalankan pengujian sendiri

Gunakan Node.js 22 dan Chrome yang sudah terpasang untuk menjalankan perintah pengembangan.

```sh
npm ci --ignore-scripts
npm test
node tests/browser.cjs chrome
node tests/model.cjs chrome
node portable.cjs
```

Tes model membutuhkan internet. Perintah terakhir membuat **SignBridge.html**. Model tetap dimuat sesuai kebutuhan. DM Sans menggunakan [SIL Open Font License](fonts/OFL.txt).

## Topik

`bisindo` `indonesian-sign-language` `sign-language` `mediapipe` `hand-tracking` `computer-vision` `accessibility` `visual-learning` `edtech` `quiz` `javascript`
