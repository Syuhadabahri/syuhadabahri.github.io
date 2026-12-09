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

## B2. Dua bahasa (EN | ID)

Tombol **EN | ID** ada di kanan atas. Pilihan pengunjung diingat browser.
Pengunjung yang browsernya berbahasa Indonesia otomatis melihat versi Indonesia.

Cara menulis teks dua bahasa:

| Tempat | Cara |
|---|---|
| Di file `.html` | `<span class="l-en">Teks Inggris</span><span class="l-id">Teks Indonesia</span>` |
| Judul dan pengantar halaman | di bagian atas file: `title` / `title_id`, `intro` / `intro_id`, `kicker` / `kicker_id` |
| Isi panjang di file `.md` (mis. `interests.md`, `cv.md`) | dua blok: `<div class="prose l-en" markdown="1">` … `</div>` dan `<div class="prose l-id" markdown="1">` … `</div>` |
| Menu | `_config.yml`: `title` dan `title_id` |
| Keterangan foto | `_data/photos.yml`: `caption` dan `caption_id` |
| Catatan pin peta | `_data/places.yml`: `note` dan `note_id` |

Kalau versi Indonesia tidak diisi, yang tampil adalah versi Inggris.

**Bahasa awal pengunjung baru** diatur di `_config.yml`, pada baris `default_lang`:
- `auto`: ikut bahasa browser pengunjung (bawaan)
- `en`: selalu mulai dari bahasa Inggris
- `id`: selalu mulai dari bahasa Indonesia

Setelah pengunjung menekan EN atau ID, pilihannya diingat dan aturan di atas tidak dipakai lagi untuk browser itu.

**Artikel cukup ditulis dalam satu bahasa.** Kalau bahasa artikel berbeda dari bahasa yang sedang dipilih pengunjung,
di atas artikel otomatis muncul tautan ke terjemahan Google Translate.
**Artikel dua bahasa (versi manual):** buat dua file, satu untuk tiap bahasa, lalu beri keduanya **kode `ref` yang sama**.
Langkah lengkapnya ada di bagian C2.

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

## C2. Artikel dalam dua bahasa

1. Tulis versi Indonesia sebagai file biasa, misalnya `2027-01-15-pertama-kali-ke-sorong.md`:

```
---
title: "Pertama kali ke Sorong"
summary: "..."
kind: experience
lang: id
ref: sorong-2027
---
```

2. Tulis versi Inggris sebagai **file terpisah**. Tanggalnya sama, judul file boleh dalam bahasa Inggris, misalnya `2027-01-15-first-time-in-sorong.md`:

```
---
title: "First time in Sorong"
summary: "..."
kind: experience
lang: en
ref: sorong-2027
---
```

3. Upload keduanya ke `_posts/`.

**Aturan `ref`:** isinya bebas (huruf kecil, angka, tanda strip), tapi **harus sama persis** di kedua file dan berbeda dari artikel lain.

**Hasilnya:**
- Daftar artikel hanya menampilkan satu versi sesuai bahasa yang dipilih pengunjung. Penghitung artikel menghitung pasangan itu sebagai satu artikel.
- Di atas artikel muncul tautan ke versi bahasa lainnya.
- Kalau pengunjung menekan EN atau ID saat membaca artikel, halaman langsung pindah ke versi bahasa itu.
- Upload kedua versi sekaligus. Kalau baru satu versi yang diupload, artikel itu hilang dari daftar dalam bahasa lainnya.
- Artikel **tanpa** `ref` tetap tampil di kedua bahasa, dengan tautan terjemahan otomatis Google Translate.


## D. Album foto

Setiap **folder** di `assets/photos/` otomatis menjadi satu album di tab Fotografi.
Foto yang ditaruh langsung di `assets/photos/` (tanpa folder) masuk album **"Other photos / Foto lainnya"**.

**Nama folder = nama kota dengan huruf kecil, spasi diganti tanda strip.**
Dengan nama ini, titik kota di World Map otomatis terhubung ke albumnya:

| Titik di peta (`places.yml`) | Nama folder |
|---|---|
| Fakfak | `assets/photos/fakfak/` |
| Kuala Lumpur | `assets/photos/kuala-lumpur/` |
| Singapore | `assets/photos/singapore/` |

Titik kota yang sudah punya album diberi **lingkaran putus-putus oranye**. Kalau titik itu diklik, albumnya langsung terbuka.
Kalau nama folder harus berbeda dari nama kota, tambahkan baris `album: nama-folder` di pin itu dalam `places.yml`.

**Membuat album baru di GitHub:**
1. Di komputer, buat folder bernama `fakfak`, lalu masukkan foto-fotonya.
2. Di GitHub, buka `assets/photos/`, lalu klik **Add file → Upload files**.
3. Seret **foldernya** (bukan isinya) ke browser. GitHub membuat folder `assets/photos/fakfak/` beserta fotonya.
4. Klik **Commit changes**.

**Menambah foto ke album yang sudah ada:** buka foldernya (misalnya `assets/photos/fakfak/`), lalu klik **Add file → Upload files**.

**Tips foto:**
- Ukuran di bawah 500 KB per foto (lebar sekitar 1600 px) supaya cepat dibuka di HP.
- Nama file tanpa spasi. Foto diurutkan menurut nama file, jadi awali dengan angka (`01-pantai.jpg`, `02-pasar.jpg`) untuk mengatur urutan.
- Hapus data lokasi untuk foto di rumah atau kos: klik kanan → Properties → Details → Remove Properties and Personal Information.

**Judul, lokasi, dan sampul album** diatur di `_data/albums.yml`:

```
fakfak:
  title: Fakfak
  place: West Papua, Indonesia
  description: Where I was born.
  description_id: Tempat saya lahir.
  cover: 03-pelabuhan.jpg      # opsional; kalau kosong dipakai foto pertama
```

**Keterangan foto** diatur di `_data/photos.yml`, dengan nama folder ditulis di depan nama file:

```
fakfak/03-pelabuhan.jpg:
  caption: "The old harbour"
  caption_id: "Pelabuhan lama"
```

## E. Menandai negara di World Map

**Cara mudah:**
1. Buka https://syuhadabahri.github.io/world-map/?edit
2. Klik negara di peta. Setiap klik mengganti statusnya: kosong → sudah dikunjungi → ingin dikunjungi → kosong.
   Mode peta datar (*Flat map*) lebih mudah dipakai untuk negara kecil.
3. Klik **Copy text** di kotak bawah peta.
4. Buka `_data/places.yml` di GitHub, klik ikon pensil, lalu ganti bagian `visited:` dan `wishlist:` dengan teks yang sudah disalin.
   Bagian `pins:` jangan dihapus. Klik **Commit changes**.

**Titik kota (pins):** saat peta belum di-zoom, setiap negara hanya tampil sebagai satu titik.
Setelah di-zoom (scroll, cubit di HP, tombol +, atau klik titik negaranya), titik itu terpecah menjadi titik kota beserta namanya.
Titik negara diletakkan di kota pertama yang berstatus `home`. Kalau tidak ada, dipakai kota pertama dalam daftar.

Koordinat bisa diambil dari Google Maps: klik kanan lokasinya, lalu angka pertama adalah `lat` dan angka kedua `lon`.

```
  - name: Singapore
    country: Singapore     # negara tempat kota itu, nama bahasa Inggris
    lat: 1.36
    lon: 103.99
    status: visited        # visited, wishlist, atau home
    note: "Airport transit, Changi"
```

## F. Kalau website tidak muncul atau error

Buka tab **Actions**. Tanda silang merah berarti ada kesalahan.
Penyebabnya biasanya tanda `---` yang hilang, tanda kutip yang tidak ditutup, atau spasi yang tidak rata di file `.yml`
(di file `.yml`, spasi di awal baris berpengaruh). Salin pesan error-nya, lalu kirim ke Claude.

## G. Agar muncul di Google

1. Buka https://search.google.com/search-console dan login dengan akun Google.
2. Pilih **URL prefix**, isi `https://syuhadabahri.github.io/`.
3. Pilih metode **HTML tag**, salin kode di dalam `content="..."`.
4. Tempel kode itu di `_config.yml` setelah `google: ` (contoh: `google: AbCdEf123xyz`), lalu commit dan tunggu 2–3 menit.
5. Kembali ke Search Console, klik **Verify**.
6. Di menu **Sitemaps**, isi `sitemap.xml`, lalu klik **Submit**.
7. Di **URL Inspection**, masukkan alamat beranda, lalu klik **Request indexing**.
