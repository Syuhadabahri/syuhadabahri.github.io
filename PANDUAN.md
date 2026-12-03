# Panduan website Syuhada Bahri

Alamat: **https://syuhadabahri.github.io**
Website dibangun dengan Jekyll dan di-host gratis di GitHub Pages.
Semua perubahan bisa dikerjakan lewat browser, tanpa menginstal apa pun.

## A. Pertama kali online

1. Buat repository bernama persis `syuhadabahri.github.io` dengan visibilitas **Public**, dan biarkan *Add README* tetap **Off**.
2. Di halaman repository yang masih kosong, klik **uploading an existing file**.
   Ekstrak ZIP, buka foldernya, **pilih semua isinya** (bukan foldernya), lalu seret ke browser.
   Pastikan folder `_data`, `_includes`, `_layouts`, `_posts`, dan `assets` ikut terupload.
   Klik **Commit changes**.
3. Buka **Settings → Pages**, pilih Source `Deploy from a branch`, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1–3 menit (progresnya terlihat di tab **Actions**), lalu buka https://syuhadabahri.github.io

## B. Isi website

| Bagian | File yang diedit |
|---|---|
| Beranda + biodata | `index.html` (cari tanda **GANTI**) |
| Study Interests | `interests.md` |
| Articles | folder `_posts/` (lihat bagian C) |
| Photography | folder `assets/photos/` + `_data/photos.yml` |
| World Map | `_data/places.yml` |
| CV | `cv.md` + `assets/files/cv.pdf` |
| Tautan LinkedIn, Scholar, email | `_config.yml`, bagian `author` dan `links` |
| Warna tema | `assets/css/style.css`, bagian `:root` paling atas |

Gambar yang dipakai: `assets/img/profile.png` (foto formal, latar sudah dihapus),
`assets/img/footer-sunrise.jpg` (foto penutup), `assets/img/mascot.png` (maskot).
Untuk mengganti salah satunya, upload file baru dengan nama yang sama persis.

## C. Menambah artikel

1. Buka folder `_posts`, lalu klik **Add file → Create new file**.
2. Beri nama file dengan format `TAHUN-BULAN-TANGGAL-judul-singkat.md`, misalnya `2027-01-15-pertama-kali-ke-sorong.md`.
3. Tempel template ini, lalu tulis artikelmu di bawahnya:

```
---
title: "Judul artikel"
summary: "Satu kalimat ringkasan, tampil di daftar artikel."
kind: experience      # experience = pengalaman, thoughts = pikiran, research = catatan riset
lang: id              # id = Bahasa Indonesia, en = English
place: Sorong         # opsional
---

Paragraf pertama...

## Subjudul

Paragraf berikutnya...
```

4. Klik **Commit changes**. Sekitar 1–2 menit kemudian artikelnya tampil.

Format dasar: `**tebal**`, `*miring*`, `## Subjudul`, `- poin`, `[teks](https://link.com)`, `> kutipan`.
Untuk gambar di dalam artikel, upload dulu ke `assets/img/`, lalu tulis `![keterangan](/assets/img/nama-file.jpg)`.

## D. Menambah foto (Photography)

1. Buka folder `assets/photos/`, lalu klik **Add file → Upload files**.
2. Beri nama file yang deskriptif sebelum diupload. Contohnya `2026-10-raja-ampat.jpg` akan tampil dengan judul "2026 10 raja ampat".
   Foto diurutkan dari nama file terbesar, jadi awali nama file dengan tanggal supaya foto terbaru tampil di atas.
3. Ukuran ideal di bawah 500 KB per foto (lebar sekitar 1600 px) supaya website cepat dibuka di HP.
4. Kalau ingin keterangan yang lebih rapi, tambahkan entri di `_data/photos.yml`:

```
2026-10-raja-ampat.jpg:
  caption: "Morning at Piaynemo"
  place: "Raja Ampat, Southwest Papua"
```

## E. Menandai negara di World Map

**Cara mudah:**
1. Buka https://syuhadabahri.github.io/world-map/?edit
2. Klik negara di peta. Setiap klik mengganti statusnya: kosong → sudah dikunjungi → ingin dikunjungi → kosong.
   Mode peta datar (*Flat map*) lebih mudah dipakai untuk negara kecil.
3. Klik **Copy text** di kotak bawah peta.
4. Buka `_data/places.yml` di GitHub, klik ikon pensil, lalu ganti bagian `visited:` dan `wishlist:` dengan teks yang sudah disalin.
   Bagian `pins:` jangan dihapus. Klik **Commit changes**.

**Titik kota (pins):** negara kecil seperti Singapore tidak terlihat di peta dunia, jadi tandai dengan pin.
Ambil koordinatnya dari Google Maps: klik kanan pada lokasi, lalu angka pertama adalah `lat` dan angka kedua `lon`.

```
  - name: Singapore
    lat: 1.29
    lon: 103.85
    status: visited        # visited, wishlist, atau home
    note: "Transit, 2026"
```

## F. Kalau website tidak muncul atau error

Buka tab **Actions**. Tanda silang merah berarti ada kesalahan.
Penyebabnya biasanya tanda `---` yang hilang, tanda kutip yang tidak ditutup, atau spasi yang tidak rata di file `.yml`
(di file `.yml`, spasi di awal baris berpengaruh). Salin pesan error-nya, lalu kirim ke Claude.
