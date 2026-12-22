---
title: "KEK Kendal: terang di dalam pagar, datar di tingkat kabupaten"
summary: "Cahaya malam, PDRB riil, synthetic control, dan event study untuk KEK Kendal. Dampaknya ada, tapi terkumpul di radius 3 km dari kawasan dan hilang ketika dihitung per kabupaten."
kind: research
lang: id
ref: kek-kendal-ntl
place: Nagoya
---

*Ringkasan:* Minggu ini saya menguji apakah KEK Kendal mengubah ekonomi Kabupaten Kendal, dan apakah cahaya malam (NTL)
alat ukur yang tepat. Di tingkat kabupaten jawabannya hampir nol: PDRB riil Kendal naik sekitar 3% di atas kabupaten
pembanding sejak 2021, tapi masih di dalam rentang placebo. Cahaya malam kabupaten tidak membantu, karena pertumbuhannya
tidak sejalan dengan pertumbuhan ekonomi. Gambarnya berubah ketika saya memperkecil skala. Di radius 0–3 km dari Kawasan
Industri Kendal (KIK), cahaya naik hampir lima kali sejak 2016, jauh di atas area pembanding. Dampaknya ada, tapi
terkumpul di dalam pagar kawasan.

![Cahaya malam di sekitar KIK dibanding sel grid pembanding](/assets/img/kek-kendal/kendal-ring-ntl-id.png)

## Pertanyaan dan data

KIK mulai beroperasi November 2016 dan ditetapkan sebagai KEK pada Desember 2019. Dosen pembimbing saya meminta saya
membagi waktunya menjadi fase: kawasan dibuka (2016–2019), transisi KEK (2020), dan KEK penuh (2021 ke atas).

- **PDRB riil kabupaten/kota:** publikasi BPS *PDRB Kabupaten/Kota di Indonesia* edisi 2009–2013 sampai 2021–2025, harga
  konstan 2010, disambung ke belakang sampai 2009 dengan pertumbuhan harga konstan 2000.
- **Cahaya malam, tiga sumber:** file VIIRS tahunan yang saya pakai sejak awal, panel bulanan VIIRS-like dari HKU
  (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)), dan Global Nighttime Light Dataset
  (produk LACC, 1992–2022).
- **Cahaya malam per ring:** rata-rata cahaya di radius 0–3, 3–10, dan 10–20 km dari KIK, ditambah 3.981 sel grid
  berukuran serupa sebagai pembanding, 2012–2024.

## 1. Cahaya malam mengikuti besar ekonomi, bukan pertumbuhannya

![Korelasi cahaya malam dengan PDRB riil, level dan pertumbuhan](/assets/img/kek-kendal/ntl-pdrb-korelasi-id.png)

**Dalam level, cahaya malam dan PDRB riil hampir searah.** Di 77 kabupaten Jawa, korelasinya 0,86–0,87 pada 2016, sama di
ketiga sumber.

**Dalam pertumbuhan, hubungannya hilang.** Korelasi pertumbuhan 2012→2022 hanya 0,14 (file lama), 0,10 (VIIRS-like), dan
−0,04 (GNLD-LACC). Contoh Kendal: cahaya kabupaten naik 156% pada 2016–2024, hampir sama dengan median Jawa (147%), sehingga
Kendal hanya peringkat 30 dari 74. PDRB riilnya naik 42%, peringkat 9.

**Seri VIIRS melebih-lebihkan pertumbuhan cahaya.** Total cahaya kabupaten Jawa naik 2,1 kali pada 2012–2022 menurut VIIRS,
1,6 kali menurut GNLD-LACC, sedangkan PDRB riil naik 1,5 kali. Daerah yang awalnya gelap paling cepat terang (korelasi
pertumbuhan cahaya dengan kecerahan awal −0,63), yang lebih mirip elektrifikasi desa daripada pertumbuhan ekonomi.

**Akibatnya, cahaya malam terlalu bising untuk efek sebesar KEK.** Dalam synthetic control Kendal, sebaran efek placebo
untuk cahaya malam 15–23%, sedangkan untuk PDRB riil 1–3%.

## 2. Efek di tingkat kabupaten: positif, kecil, belum signifikan

![Selisih PDRB riil Kendal dengan kabupaten Jawa lain](/assets/img/kek-kendal/kendal-pdrb-event-id.png)

**Sebelum 2016, Kendal bergerak bersama kabupaten lain.** Dalam regresi efek tetap kabupaten dan tahun dengan 62 kabupaten
Jawa sebagai pembanding, selisih Kendal sebelum KIK dibuka tidak pernah lebih dari 0,6%.

**Setelahnya, selisih itu naik pelan:**

| Fase | Selisih PDRB riil | p placebo |
|---|---|---|
| Kawasan dibuka, 2016–2019 | +0,3% | 0,79 |
| Transisi KEK, 2020 | +1,1% | 0,62 |
| KEK penuh, 2021–2025 | +3,2% | 0,29 |

Per tahun, selisihnya +3,6% pada 2024 dan +6,1% pada 2025 (p = 0,13), tapi angka 2025 masih sangat sementara. Dengan efek
tetap provinsi × tahun, fase KEK penuh menjadi +2,7%. Pembandingnya tidak memuat tetangga Kendal, tuan rumah KEK lain, dan
kabupaten migas atau kilang (Cilacap, Bojonegoro, Indramayu, Bangkalan, Tuban). Karena hanya ada satu kabupaten yang
"diperlakukan", p dihitung dengan memberi dummy Kendal ke setiap kabupaten pembanding secara bergantian.

**Synthetic control memberi gambaran yang sama: sekitar +2%, belum signifikan.** Donornya 59 kabupaten Jawa, tanpa
kabupaten migas dan kilang (Cilacap, Bojonegoro, Indramayu, Bangkalan, Tuban, Blora) dan tanpa Ciamis, yang PDRB-nya turun
27% di 2012 karena Pangandaran dimekarkan.

| Synthetic control, PDRB riil 2017–2025 | Efek | p placebo |
|---|---|---|
| Standar (bobot ≥ 0, jumlah 1), pra-periode 2009–2016 | +2,2% | 0,08 |
| Bobot negatif (ridge) | +2,0% | 0,15 |
| Ridge, bobot dipaksa berjumlah 1 | +1,6% | 0,17 |
| Bobot rata ke semua donor (DiD biasa) | +1,8% | 0,22 |
| Pra-periode 2013–2016 saja | +1,6 sampai +2,0% | 0,13–0,18 |
| Tanpa 2025 (data masih sementara) | +1,8% | 0,12 |

*Koreksi 22 Desember 2026:* versi pertama catatan ini menulis +7% (p = 0,08). Angka itu datang dari donor migas dan dari
PDRB 2009–2012 yang disambung dari seri tahun dasar 2000. Tafsiran bobot negatif juga saya ubah. Dengan 59 donor dan hanya
8 tahun pra-periode, SCM standar sudah pas hampir sempurna, dan banyak kombinasi bobot sama-sama pas. Ridge lalu menyebar
bobot hampir rata ke semua donor (bobot negatifnya berjumlah −0,18, dan total bobotnya 0,98, bukan 1). Jadi bobot negatif
tidak menyelesaikan masalah utamanya: terlalu banyak donor untuk terlalu sedikit tahun.

**Untuk semua KEK industri di Indonesia, efek rata-ratanya juga kecil.** Event study Callaway–Sant'Anna dengan sekitar 390
kabupaten/kota yang tidak pernah menjadi KEK sebagai pembanding: +1,1% tanpa daerah migas (p = 0,64). Kalau Kendal
dihitung mulai 2017 (KIK beroperasi sejak November 2016), bukan dari tahun PP 2019, hasilnya +1,2% (p = 0,58). Diagnostik
de Chaisemartin–D'Haultfœuille menemukan nol sel berbobot negatif. Dengan pembanding sebanyak itu, masalah bobot negatif
pada two-way fixed effects tidak muncul. Di analisis saya sebelumnya, masalah itu baru terlihat ketika kabupaten yang tidak
pernah menjadi KEK dikeluarkan dari pembanding (15–18 sel berbobot negatif, semuanya tahun-tahun akhir Sei Mangkei, MBTK,
dan Bitung).

## 3. Di dalam pagar: cahaya KIK naik hampir lima kali

**Radius 0–3 km dari KIK menyala jauh lebih cepat daripada area dengan kecerahan awal serupa.** Indeks cahayanya naik dari
100 (2016) ke 494 (2024). Median 1.051 sel pembanding naik ke 237.

| Area | Rata-rata 2021–2024 vs 2012–2016 | Selisih dengan median pembanding | Persentil | p |
|---|---|---|---|---|
| KIK inti, 0–3 km | +277% | +61% | 94 | 0,06 |
| Ring 3–10 km | +71% | −16% | 23 | 0,77 |
| Ring 10–20 km | +58% | −17% | 21 | 0,79 |

**Sebelum kawasan dibuka, KIK tidak menonjol.** Placebo waktu (2014–2016 dibanding 2012–2013) memberi −6% (p = 0,66).

**Tidak terlihat limpahan ke sekitarnya.** Ring 3–10 km dan 10–20 km justru tumbuh lebih lambat dari pembandingnya.

**Inilah yang menjelaskan hasil datar di tingkat kabupaten.** Radius 3 km mencakup sekitar 28 km², kira-kira 3% dari luas
Kendal (1.008 km²). Lonjakan di area sekecil itu tertutup oleh sisa kabupaten yang tumbuh biasa saja.

## 4. Kota Semarang tumbuh lebih cepat dari Kendal

**PDRB riil Kota Semarang naik 9,2% di atas pembanding pada fase KEK penuh, hampir tiga kali Kendal.** Batang naik 3,6%.
Bisa jadi sebagian kegiatan yang terkait KIK (logistik, pelabuhan, jasa) tercatat di Semarang, atau Semarang tumbuh karena
alasannya sendiri. Data ini belum bisa membedakan keduanya. Di data emisi, tidak ada tanda bahwa emisi KIK tercatat di
Semarang; lihat [catatan riset soal emisi tiga kabupaten](/articles/2026/tiga-kabupaten-satu-pltu-emisi-edgar/).

## Untuk riset saya

- **Outcome utama di tingkat kabupaten: PDRB riil.** Cahaya malam tetap dipakai, tapi pada skala kawasan (ring), bukan
  kabupaten.
- **Synthetic control perlu donor yang bersih** dari kabupaten migas, kilang, dan pemekaran, karena PDRB mereka mengikuti
  harga dan produksi migas atau perubahan batas wilayah. Pra-periode juga perlu cukup panjang dibanding jumlah donor.
- **Langkah berikutnya:** synthetic control pada tingkat sel grid untuk KIK inti; menguji Kota Semarang dengan kota-kota
  sebanding; dan built-up area serta NO₂ Sentinel-5P sebagai outcome lokal lain.

## Batasan

- **p = 0,06 untuk KIK inti belum di bawah 0,05.** Pembandingnya lebih dari seribu sel, jadi hasilnya cukup kuat, tapi
  belum pasti.
- **Lokasi sel pembanding belum saya petakan.** Sebagian bisa jadi kawasan industri lain yang juga menyala, yang justru
  membuat efek KIK terlihat lebih kecil.
- **Lonjakan cahaya 2023 muncul hampir di semua seri.** Di [catatan soal api dan cahaya malam](/articles/2026/api-asap-dan-cahaya-malam/)
  saya menemukan tahun kering tampak lebih terang, jadi angka 2023–2024 perlu dibaca hati-hati.
- **Satu kabupaten, satu kawasan.** Hasil ini belum bisa digeneralisasi ke KEK lain.
- **Seri penduduk BPS patah di 2020** karena disesuaikan dengan Sensus Penduduk 2020, jadi PDRB per kapita belum saya pakai.

## Cara dibuat

Python. PDRB diambil dari PDF BPS dengan pdfplumber dan pdftotext. Synthetic control dengan intersep (bobot ≥ 0, jumlah 1),
versi ridge yang membolehkan bobot negatif (λ dipilih dengan validasi silang), versi ridge berjumlah 1, dan bobot rata. Regresi efek tetap dengan inferensi placebo antar-kabupaten. Event study
Callaway–Sant'Anna dengan inferensi acak (999 undian) dan diagnostik bobot de Chaisemartin–D'Haultfœuille. Analisis ring
membandingkan perubahan log cahaya dengan sel grid yang kecerahan 2012–2016-nya setengah sampai dua kali KIK.

{% include research-code.html nb="kek_kendal_ntl_colab.ipynb" code="kek_kendal_scm.py" n="19" note_id="Data dibaca dari Google Drive saya; kalau ingin menjalankannya dengan akun lain, salin dulu file datanya ke Drive Anda (nama file tercantum di sel pertama). Seluruh notebook butuh sekitar 15 menit." note_en="The data are read from my Google Drive; to run it from another account, first copy the data files to your Drive (file names are listed in the first cell). The whole notebook takes about 15 minutes." %}
