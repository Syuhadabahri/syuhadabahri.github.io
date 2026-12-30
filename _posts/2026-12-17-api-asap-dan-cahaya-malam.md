---
title: "Api, asap, dan cahaya malam: yang terlihat saat dua data satelit disatukan"
summary: "Titik api NASA FIRMS dan cahaya malam bulanan untuk 514 kabupaten, 2012–2025. Asap memadamkan cahaya, panas industri mengonfirmasi smelter nikel, dan tahun kering tampak lebih terang."
kind: research
lang: id
ref: fire-ntl
---

*Ringkasan:* Saya menempelkan 3,9 juta deteksi panas satelit (NASA FIRMS, 2012–2026) ke 514 kabupaten/kota, lalu
membandingkannya dengan cahaya malam bulanan. Ada tiga hal yang muncul. Kebakaran besar membuat kabupaten tampak
lebih redup. Panas industri yang baru muncul menunjuk ke kabupaten-kabupaten nikel yang sama dengan yang terlihat dari
cahaya. Dan tahun yang kering dan jarang berawan tampak lebih terang di seluruh Indonesia, termasuk lompatan 2023.

{% include fire-ntl.html %}

## Dua data, satu satelit

- **Titik api:** deteksi panas VIIRS S-NPP 375 m dari [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/), 20 Januari 2012
  sampai 2 November 2026. Setiap titik punya jenis: kebakaran vegetasi, gunung api, sumber panas statis (industri, flare),
  atau lepas pantai. Titik berkeyakinan rendah dibuang. Datanya saya simpan di
  [github.com/Syuhadabahri/Data](https://github.com/Syuhadabahri/Data).
- **Cahaya malam:** MVNL bulanan (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)),
  dijumlahkan per kabupaten. Sensornya sama-sama VIIRS: titik api dari kanal inframerah, cahaya dari kanal cahaya tampak.
- **Penggabungan:** 99,6% titik jatuh di dalam salah satu dari 514 kabupaten; sisanya di laut atau tepat di garis pantai.
- **Anomali cahaya:** log cahaya bulan itu dikurangi rata-rata kabupaten itu untuk tahun yang sama dan untuk bulan
  kalender yang sama. Angka 0% berarti "seperti biasanya untuk kabupaten itu, bulan itu, tahun itu". Bulan berawan
  (di bawah 50% median 13 bulan) dibuang dulu.

## Asap memadamkan cahaya, tapi hanya kalau apinya sangat banyak

**Saat kebakaran sangat besar, cahaya kabupaten turun.** Kalau dalam sebulan ada lebih dari 1.000 titik api vegetasi per
1.000 km², cahaya rata-rata 14,6% di bawah biasanya (95%: −23,5% sampai −6,6%; 22 kabupaten-bulan). Di 300–1.000 titik,
turunnya 3,9%, tapi rentangnya masih mencakup nol. Contoh September 2015: Kapuas −40%, Pulang Pisau −20%, Ogan Komering Ilir −14%. Penjelasan yang paling
masuk akal adalah asap tebal yang menghalangi cahaya kota dari pandangan satelit.

**Api yang sedikit justru sedikit menambah cahaya,** sekitar +2% pada 3–30 titik per 1.000 km². Di rentang itu, kabupaten-bulan
yang porsi titik apinya terdeteksi malam hari di atas median sedikit lebih terang (+2,2% vs +1,6%). Ini mengindikasikan nyala api ikut
tertangkap sebagai cahaya, tapi efeknya kecil.

**Angka ini baru jujur setelah bulan berawan dibuang.** Versi pertama saya, yang masih memuat bulan berawan,
menghasilkan angka yang jauh lebih besar:

| Titik api per 1.000 km² per bulan | Dengan bulan berawan | Tanpa bulan berawan |
|---|---|---|
| 3–10 | +6,9% | +1,7% |
| 300–1.000 | −8,6% | −3,9% |
| di atas 1.000 | −29,3% | −14,6% |

Sebabnya: bulan kebakaran adalah bulan kering, dan bulan kering jarang berawan. Sebagian dari "api menambah cahaya" dan
"asap memadamkan cahaya" ternyata adalah langit yang lebih cerah atau lebih mendung. Bentuk polanya tetap, tapi besarnya
kira-kira separuh.

## Panas industri menunjuk ke kabupaten nikel

**Kabupaten yang paling terang pertumbuhannya juga muncul di data panas, dari sumber yang sama sekali terpisah.**
Kabupaten-kabupaten berikut tidak punya titik panas industri di 2013–14, lalu punya ratusan per tahun di 2024–25:

| Kabupaten | Titik panas industri per tahun, 2013–14 → 2024–25 | Kelipatan cahaya malam |
|---|---|---|
| Konawe | 0 → 1.047 | 15,9× |
| Morowali | 0 → 963 | 48,8× |
| Morowali Utara | 0 → 347 | 23,3× |
| Halmahera Selatan | 0 → 768 | 37,3× |
| Halmahera Tengah | 0 → 935 | 104,5× |
| Bojonegoro | 0 → 214 | 3,1× |
| Balangan | 0 → 505 | 3,5× |
| Paser | 0 → 418 | 1,8× |

Lima kabupaten teratas adalah lokasi kawasan pengolahan nikel yang sudah muncul di
[catatan sebelumnya]({{ '/articles/2026/penyebaran-cahaya-malam-indonesia/' | relative_url }}). Bojonegoro adalah ladang
minyak Banyu Urip. Di 73 kabupaten yang punya panas industri, perubahan jumlah titik panas dan perubahan cahaya
berkorelasi 0,60.

**Tidak semua panas menyala.** Paser mendapat 418 titik panas industri baru per tahun, tapi cahayanya hanya naik 1,8×, di
bawah rata-rata nasional; Balangan mendapat 505 dan cahayanya naik 3,5×, hanya sedikit di atasnya. Sumber panasnya belum saya identifikasi. Sebaliknya, Luwu Timur punya titik
panas industri terbanyak di seluruh periode (20.563), tapi panasnya sudah ada sejak 2012, jadi tidak menambah pertumbuhan.

## Tahun kering tampak lebih terang

**Pertumbuhan cahaya nasional dari tahun ke tahun mengikuti cuaca.** Perubahan porsi bulan berawan dan pertumbuhan
total cahaya berkorelasi −0,86 di 13 pasang tahun. Setiap kenaikan 1 poin porsi bulan berawan sejalan dengan
pertumbuhan cahaya 0,8 poin lebih rendah.

| Tahun | Bulan berawan | Titik api vegetasi | Pertumbuhan cahaya (bulan berawan dibersihkan) |
|---|---|---|---|
| 2015 (El Niño) | 9,3% | 812 ribu | +16,0% |
| 2016 | 18,7% | 102 ribu | −2,4% |
| 2019 (kering) | 5,5% | 395 ribu | +9,1% |
| 2020 | 13,5% | 75 ribu | −0,6% |
| 2022 (basah) | 28,7% | 45 ribu | −4,3% |
| 2023 (El Niño) | 16,4% | 217 ribu | +24,5% |

**Lompatan 2023 kemungkinan besar sebagian besar adalah cuaca.** Di 2023, 82% kabupaten naik lebih dari 10%. Pola yang
merata seperti ini lebih cocok dengan langit yang lebih cerah daripada ledakan ekonomi serentak. Membuang bulan berawan
tidak cukup, dan memakai bulan kemarau saja juga tidak (versi itu malah naik 34% di 2023), karena kemarau El Niño lebih
cerah daripada kemarau biasa.

## Teka-teki: Karo

Data panas mencatat Gunung Sinabung di Karo: titik panas gunung api muncul di 2014–2021, lalu hilang. Tapi cahaya Karo
naik tajam justru di 2023–2025, ketika tidak ada titik panas sama sekali. Jadi lonjakan cahaya Karo bukan dari lava.
Penyebabnya belum saya ketahui.

## Untuk riset saya

- **Bulan berasap perlu ditandai** seperti bulan berawan, terutama di Sumatra dan Kalimantan.
- **Titik panas industri bisa jadi masker:** sel yang panas hampir setiap bulan ditutup dari raster cahaya sebelum
  dijumlahkan, supaya cahaya pabrik tidak dibaca sebagai pertumbuhan wilayah.
- **Perbandingan antar tahun harus memperhitungkan cuaca.** Synthetic control membandingkan kabupaten pada tahun yang
  sama, jadi cuaca yang sama-sama dialami ikut terhapus sebagian. Itu hanya berlaku kalau kabupaten pembandingnya punya
  iklim yang mirip; untuk Kendal, pembanding di pantai utara Jawa lebih aman daripada di Kalimantan.

*Koreksi 30 Desember 2026:* versi pertama menempelkan titik ke file batas kabupaten yang lebih kasar (96,5% titik masuk ke
kabupaten). Angka di atas sekarang berasal dari kode yang diterbitkan dan batas Indonesia514 (99,6% titik masuk).
Perubahan utama: titik panas industri Halmahera Tengah 57 → 935 dan Halmahera Selatan 316 → 768 per tahun, Balangan
menggantikan Tabalong di tabel, dan efek kebakaran sangat besar −14,6%, bukan −13,4%. Kesimpulannya tidak berubah.

## Batasan

- **Korelasi tahunan hanya dari 13 pasang tahun.** Arahnya konsisten, tapi angkanya bisa berubah dengan data baru.
- **Jenis titik panas berasal dari NASA, bukan dari pengecekan lapangan.** Kolom jenis juga belum ada untuk Oktober–November
  2026.
- **Anomali cahaya membandingkan dengan rata-rata kabupaten itu sendiri,** jadi angkanya menunjukkan perubahan sesaat,
  bukan tingkat pembangunan.
- **Deskriptif, bukan sebab-akibat.**

## Cara dibuat

Python di Colab dan di komputer saya: titik api ditempelkan ke kabupaten dengan uji titik-dalam-poligon, lalu dijumlahkan
per kabupaten-bulan dan digabung dengan panel cahaya malam. Interval kepercayaan dihitung dengan mengambil ulang
kabupaten (200 kali). Peta interaktifnya memakai Leaflet; titik api ditampilkan per sel 0,1° (±11 km) per bulan.

{% include research-code.html nb="api_asap_cahaya_malam_colab.ipynb" code="fire_ntl.py" note_id="Tidak perlu Google Drive: notebook mengunduh sendiri datanya dari situs ini dan dari repositori publik (sumber dan lisensi di sel pertama)." note_en="No Google Drive needed: the notebook downloads its data from this site and from public repositories (sources and licences in the first cell)." %}
