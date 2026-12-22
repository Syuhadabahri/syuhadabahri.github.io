---
title: "Ke mana cahaya malam Indonesia menyebar, 2012–2025"
summary: "Peta bulanan 514 kabupaten/kota. Total cahaya naik 2,6 kali, porsi Jawa turun, dan lonjakan terbesar ada di kabupaten smelter nikel."
kind: research
lang: id
ref: ntl-spread
---

*Ringkasan:* Antara 2012–13 dan 2024–25, total cahaya malam di 514 kabupaten/kota Indonesia naik 2,6 kali. Kenaikannya
tidak sama di semua tempat. Luar Jawa tumbuh lebih cepat, ketimpangan cahaya antarkabupaten turun hampir setiap tahun, dan
lonjakan terbesar terjadi di beberapa kabupaten tempat smelter nikel dibangun. Catatan ini merangkum hasil coding saya dengan
data cahaya malam bulanan.

{% include ntl-pixelmap.html %}

## Apa yang diukur

- **Data:** cahaya malam bulanan seri VIIRS-like dari Cheng et al. (2026), Januari 2012 sampai Desember 2025 (168 bulan,
  resolusi sekitar 500 m). Data dari repositori HKU, [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315).
- **Satuan wilayah:** 514 kabupaten/kota dengan batas yang sama untuk semua tahun. Untuk tiap bulan, nilai semua piksel di
  dalam batas kabupaten dijumlahkan.
- **Awan:** di musim hujan, awan menutupi satelit sehingga cahaya tampak meredup. Kabupaten-bulan yang nilainya di bawah 50%
  dari median 13 bulan di sekitarnya, atau nol, saya tandai sebagai bulan berawan. Ada 18,4% kabupaten-bulan yang tertandai.
  Nilainya diisi dengan interpolasi linear (dalam skala log) dari bulan-bulan di sekitarnya.
- **Pembanding:** angka tahunan adalah rata-rata bulanan. Perubahan dihitung dari rata-rata 2012–13 ke rata-rata 2024–25,
  supaya satu tahun yang janggal tidak menentukan hasil.

Peta di bawah ini versi per kabupaten. Semua angka di catatan ini dihitung dari data yang sama dengan peta ini.

{% include ntl-timelapse.html %}

## Jawa masih paling terang, tapi porsinya turun

**Porsi Jawa dari total cahaya turun dari 59,4% menjadi 55,9%.** Total cahaya di Jawa naik 2,5 kali, paling lambat di antara
tujuh kelompok pulau. Sulawesi naik 3,4 kali, Bali–Nusa Tenggara 3,3 kali, dan Maluku 5,9 kali.

![Kelipatan total cahaya per kelompok pulau, 2012–13 ke 2024–25](/assets/img/ntl/ntl-pulau-id.png)

**Hasil ini tidak bergantung pada cara mengisi bulan berawan.** Kalau hanya memakai bulan kemarau (Mei–September) dengan data
mentah, porsi Jawa justru turun lebih banyak, dari 63% ke 57%.

## Ketimpangan antarkabupaten turun hampir setiap tahun

**Koefisien Gini cahaya malam antarkabupaten turun dari 0,72 (2012) ke 0,63 (2025).** Porsi 10% kabupaten paling terang
(51 kabupaten) turun dari 57% ke 44% dari total cahaya. Gini turun di 11 dari 13 pergantian tahun; dua kali naik, yaitu
2012→2013 dan 2023→2024.

![Koefisien Gini cahaya malam antarkabupaten, 2012–2025](/assets/img/ntl/ntl-ketimpangan-id.png)

**Kabupaten yang awalnya redup cenderung tumbuh lebih cepat.** Korelasi antara kepadatan cahaya awal (cahaya per km², dalam
log) dan laju pertumbuhannya adalah −0,45 untuk 514 kabupaten, dan −0,68 kalau hanya memakai bulan kemarau. Dalam ekonomi
regional, pola ini mirip dengan *konvergensi beta*. Bedanya, yang diukur di sini cahaya, bukan PDRB.

## Lonjakan terbesar ada di kabupaten nikel

**Tiga kabupaten dengan pertumbuhan tertinggi semuanya kabupaten nikel:** Morowali naik 46 kali, Halmahera Selatan 32 kali,
dan Konawe 20 kali. Halmahera Tengah bahkan naik sekitar 90 kali, tapi dari titik awal yang sangat redup, sehingga tidak masuk
grafik di bawah. Di kabupaten-kabupaten ini ada kawasan pengolahan nikel: IMIP di Morowali, Pulau Obi di Halmahera Selatan,
Weda Bay di Halmahera Tengah, dan Morosi di Konawe.

![Sepuluh kabupaten dengan pertumbuhan cahaya tertinggi](/assets/img/ntl/ntl-kabupaten-id.png)

**Tanpa lima kabupaten nikel, cerita Maluku berubah, tapi cerita besarnya tidak.** Saya hitung ulang dengan mengeluarkan
Morowali, Morowali Utara, Konawe, Halmahera Selatan, dan Halmahera Tengah:

| | Semua kabupaten | Tanpa kabupaten nikel |
|---|---|---|
| Pertumbuhan Maluku | 5,9× | 3,1× |
| Porsi Maluku dari total cahaya | 0,5% → 1,1% | 0,4% → 0,5% |
| Pertumbuhan Sulawesi | 3,4× | 3,0× |
| Gini antarkabupaten | 0,72 → 0,63 | 0,72 → 0,63 |

Artinya, kenaikan porsi Maluku hampir seluruhnya datang dari nikel: Halmahera Selatan dan Halmahera Tengah saja menyumbang
sekitar 60% tambahan cahaya di Maluku. Sulawesi tetap tumbuh lebih cepat dari Jawa tanpa nikel, dan penurunan Gini tetap sama.

## Papua: tumbuh, tapi jaraknya tidak menyempit

**Cahaya di Papua naik 2,8 kali, sama dengan Kalimantan, tapi porsinya tetap 0,9%.** Kepadatan cahaya per km² di Jawa sekitar
177 kali Papua pada 2012, dan sekitar 175 kali pada 2025.

Beberapa angka kabupaten yang dekat dengan saya:

| Kabupaten/kota | Kelipatan cahaya, 2012–13 ke 2024–25 |
|---|---|
| Kabupaten Sorong | 1,6× |
| Kota Sorong | 2,4× |
| Fakfak | 4,1× |
| Kendal (KEK yang sedang saya teliti) | 3,5× |
| Batang | 4,5× |
| Rata-rata nasional | 2,6× |

Kabupaten Sorong, tempat KEK Sorong berada, tumbuh paling lambat di tabel ini. Angka ini belum bisa dibaca sebagai dampak KEK,
ke arah mana pun; untuk itu tesis saya memakai metode lain.

## Batasan

- **Cahaya bukan ekonomi.** Smelter, pembakaran gas (*flare*), dan kebakaran tampak sangat terang; pertanian dan jasa tidak.
  Musi Rawas, misalnya, cahayanya turun sekitar 60% padahal titik awalnya besar. Saya belum mengecek penyebabnya.
- **Tahun pertama data.** Beberapa kabupaten pegunungan Papua (Nduga, Puncak, Intan Jaya) tampak "padam". Nilai mereka di 2012
  jauh lebih tinggi daripada semua tahun sesudahnya, jadi kemungkinan besar ini gangguan data di tahun pertama, bukan
  kegelapan sungguhan.
- **Satu tahun yang janggal.** Total cahaya turun 4,3% di 2022 lalu naik 24,5% di 2023. Lompatan sebesar itu perlu dicek
  apakah berasal dari perubahan data, sebelum dipakai untuk menarik kesimpulan.
- **Deskriptif, bukan sebab-akibat.** Catatan ini menunjukkan *di mana* cahaya bertambah, bukan *kenapa*.

## Cara dibuat

Semua dikerjakan dengan Python di Google Colab. Raster bulanan dunia dipotong ke kotak Indonesia, lalu dijumlahkan per
kabupaten dengan `rasterio` (peta kabupaten diubah sekali menjadi raster zona, lalu dipakai ulang untuk semua bulan).
Pengolahan tabel memakai `pandas` dan `geopandas`.

Ada dua peta di catatan ini. **Peta piksel** (paling atas) dibuat dengan mengubah setiap bulan menjadi satu gambar lebar 4.000
piksel (sekitar 1,3 km per piksel di khatulistiwa) dalam proyeksi peta web, dengan skala kecerahan logaritmik yang sama untuk
semua bulan. Gambar-gambar itu ditampilkan di atas garis pantai dengan Leaflet. **Peta kabupaten** adalah satu halaman HTML
mandiri: batas kabupaten disederhanakan menjadi SVG, dan data bulanannya disimpan di dalam halaman itu sendiri.

{% include research-code.html nb="penyebaran_cahaya_malam_colab.ipynb" code="ntl_spread.py" note_id="Data dibaca dari Google Drive saya; kalau ingin menjalankannya dengan akun lain, salin dulu file datanya ke Drive Anda (nama file tercantum di sel pertama)." note_en="The data are read from my Google Drive; to run it from another account, first copy the data files to your Drive (file names are listed in the first cell)." %}
