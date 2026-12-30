---
title: "Tiga kabupaten, satu PLTU: yang terlihat dan tidak terlihat di data emisi EDGAR"
summary: "Data emisi EDGAR untuk Kendal, Batang, dan Kota Semarang, 2000–2025. PLTU Batang langsung terlihat; ratusan pabrik di Kawasan Industri Kendal tidak."
kind: research
lang: id
ref: edgar-kendal
place: Nagoya
---

*Ringkasan:* Saya ingin tahu apakah pabrik-pabrik di Kawasan Industri Kendal (KIK) meninggalkan jejak di data emisi.
Jawabannya tidak. Data emisi EDGAR untuk Kendal, Batang, dan Kota Semarang hanya menangkap satu sumber baru yang besar,
yaitu PLTU Batang 2 × 1.000 MW yang mulai beroperasi Agustus 2022. Emisi Kendal naik pelan, sejajar dengan tren lama,
padahal cahaya malam di dalam KIK naik hampir lima kali lipat. Emisi juga tidak "pindah" ke Kota Semarang. Kesimpulan
saya: EDGAR tidak cocok untuk mengukur dampak kawasan industri ringan seperti KIK.

![Emisi N₂O, SO₂, dan karbon hitam di Batang, Kendal, dan Kota Semarang](/assets/img/edgar-kendal/emisi-tiga-kabupaten-id.png)

## Data

- **Emisi:** EDGAR dari Joint Research Centre Komisi Eropa, dijumlahkan ke batas 514 kabupaten/kota. N₂O dari
  EDGAR 2026 GHG (2000–2025); SO₂, NOₓ, CO, dan karbon hitam (BC) dari EDGAR v8.1 Air Pollutants (2000–2022). Semuanya
  berlisensi CC BY 4.0. Nilai aslinya berupa kepadatan bulanan (ton/km²/bulan), yang saya jumlahkan per tahun.
- **Kabupaten:** Kendal, Batang (tetangga di barat, lokasi PLTU Batang dan Kawasan Industri Terpadu Batang), dan Kota
  Semarang (tetangga di timur, berbatasan langsung dengan KIK). Untuk Kendal saja, saya juga punya NOₓ dan CO.
- **Pembanding:** cahaya malam di radius 0–3 km dari KIK dan PDRB riil Kendal dari BPS, dari catatan riset saya
  [tentang KEK Kendal](/articles/2026/kek-kendal-terang-di-dalam-pagar/).
- **Yang sengaja tidak saya tampilkan:** seri CO₂ fosil (IEA-EDGAR) dan total gas rumah kaca (GWP100). Lisensinya tidak
  mengizinkan data itu disebarkan ulang ke publik. Polanya sama dengan N₂O di bawah: lonjakan besar di Batang pada 2022,
  tidak ada lonjakan di Kendal.

## PLTU Batang: bukti bahwa EDGAR bisa melihat sumber baru

**N₂O Batang hampir dua kali lipat dalam satu tahun.** Indeksnya (2016 = 100) 109 pada 2021 dan 200 pada 2022, lalu
bertahan di sekitar 190 sampai 2025. Waktunya cocok dengan PLTU Batang 2 × 1.000 MW di Ujungnegoro, Kandeman, yang
mencapai operasi komersial pada 15 Agustus 2022 (unit 1) dan 31 Agustus 2022 (unit 2).

**Artinya, EDGAR memang mencatat sumber titik baru, asal cukup besar.** Ini penting sebagai "kontrol positif": kalau
EDGAR tidak menangkap apa pun di Kendal, itu bukan karena datanya buta terhadap perubahan sama sekali.

## Kendal: datar, padahal kawasannya menyala

![Cahaya malam di KIK dibanding emisi Kendal dan PDRB riil Kendal](/assets/img/edgar-kendal/kendal-cahaya-vs-emisi-id.png)

**Tidak ada satu tahun pun dengan lonjakan emisi di Kendal.** Dari 2016 ke tahun data terakhir, NOₓ naik 17% (sampai
2022), N₂O naik 14% (sampai 2025), dan CO turun 30% (sampai 2022). Di periode yang sama, PDRB riil Kendal naik 54% dan
cahaya malam di radius 0–3 km KIK naik dari indeks 100 ke 494.

**Pertumbuhan emisi tahunan Kendal hampir tidak ikut PDRB-nya.** Korelasi pertumbuhan tahunan dengan PDRB riil, 2010–2022
tanpa 2020: NOₓ 0,25, N₂O −0,06, CO −0,06.

## Apakah emisinya pindah ke Semarang?

KIK ada di Kaliwungu, di ujung timur Kendal, menempel ke batas Kota Semarang. Grid EDGAR berukuran 0,1° (sekitar 11 km),
jadi saya menduga emisi pabrik KIK bisa terbagi ke Kota Semarang.

| Perubahan, rata-rata 2021–akhir vs 2012–2016 | Batang | Kendal | Kota Semarang |
|---|---|---|---|
| N₂O (sampai 2025) | +69% | +11% | +20% |
| SO₂ (sampai 2022) | −5% | 0% | +5% |
| Karbon hitam (sampai 2022) | −48% | −38% | −15% |

**Dugaan itu tidak didukung data.** Kota Semarang tidak melonjak setelah KIK dibuka; kenaikannya bertahap, sama seperti
sebelum 2016. Satu-satunya lonjakan ada di Batang, dan itu PLTU.

## Kenapa pabrik KIK tidak terlihat

Saya belum bisa memastikannya, tapi ada tiga penjelasan yang konsisten dengan data:

1. **EDGAR membagi emisi nasional ke peta memakai proksi.** Untuk sebagian besar sektor, porsi tiap kabupaten hampir tidak
   berubah dari tahun ke tahun. Dalam panel N₂O 514 kabupaten, setelah tren nasional dibuang, hanya tersisa 0,4% variasi
   untuk proses industri, 3% untuk pertanian, dan 5% untuk transportasi. N₂O proses industri Kendal naik 65% pada
   2016–2025, persis seperti angka nasional (64%).
2. **Hanya sumber titik besar yang benar-benar dipetakan.** Pembakaran industri adalah satu-satunya sektor N₂O dengan
   variasi lokal yang nyata (94%). Tapi di sektor ini Kendal justru naik lebih lambat dari nasional (+14% vs +51%), dan
   synthetic control tidak menemukan efek (−4%, p = 0,87).
3. **Emisi listrik tercatat di pembangkit, bukan di pabrik.** Pabrik ringan yang memakai listrik PLN memindahkan emisinya ke
   PLTU, termasuk PLTU Batang.

## Satu keanehan: lonjakan serentak 2022

**SO₂ dan NOₓ naik bersamaan di ketiga kabupaten pada 2022:** SO₂ +12% (Batang), +18% (Kendal), +28% (Kota
Semarang); NOₓ +6%, +9%, dan +14%. Karbon hitam hampir tidak bergerak (+0,4%, +1%, +3%). Kenaikan serentak di tiga kabupaten dengan ekonomi berbeda lebih mirip
perubahan metode di tahun terakhir data v8.1 daripada aktivitas nyata. Anehnya lagi, SO₂ Batang hanya naik 12% pada tahun
PLTU batu bara 2.000 MW mulai beroperasi. Dugaan saya, seri polutan udara v8.1 belum memasukkan PLTU itu, sementara seri
gas rumah kaca 2026 sudah.

*Koreksi 30 Desember 2026:* versi pertama catatan ini menulis karbon hitam −10%, +1%, dan +11% (tabel) serta +6%, +9%, dan
+14% pada 2022. Angka itu sebenarnya NOₓ: file unduhan berlabel karbon hitam ternyata berisi seri NOₓ. Dihitung ulang dari
panel EDGAR per kabupaten di repositori publik Indonesia514, karbon hitam turun 48% (Batang), 38% (Kendal), dan 15% (Kota
Semarang), dan hanya naik 0–3% pada 2022. Kesimpulannya tidak berubah.

## Untuk riset saya

- **EDGAR tidak saya pakai sebagai outcome utama** untuk mengukur dampak KEK Kendal. Paling jauh, ia jadi bukti mengapa data
  emisi hasil pembagian proksi tidak cocok untuk evaluasi kawasan.
- **NO₂ dari Sentinel-5P tetap layak dicoba,** karena itu pengukuran satelit langsung, bukan inventaris. Datanya baru mulai
  2018, jadi lebih cocok untuk fase setelah KEK ditetapkan (Desember 2019).
- **Batang tidak bisa jadi pembanding untuk data emisi sejak 2022.** PLTU-nya mendominasi seluruh seri.

## Batasan

- **Hanya tiga kabupaten.** Tidak ada uji statistik; ini perbandingan deskriptif.
- **Hanya total semua sektor** untuk ketiga kabupaten. Panel per sektor baru saya punya untuk N₂O.
- **Panduan metode atlas yang saya pakai berupa hasil pindaian,** jadi cara pembagian ke kabupaten belum saya baca langsung.

## Cara dibuat

Python. Kepadatan emisi bulanan dijumlahkan per tahun, lalu dijadikan indeks 2016 = 100 dan dibandingkan dengan rata-rata
2012–2016. Variasi per sektor diukur dari sisa variasi log emisi setelah efek kabupaten dan efek tahun dibuang. Tanggal
operasi PLTU Batang dari Bhimasena Power Indonesia dan pemberitaan PLN (Agustus 2022).

{% include research-code.html nb="edgar_tiga_kabupaten_colab.ipynb" code="edgar_kendal.py" n="16" note_id="Tidak perlu Google Drive: notebook mengunduh sendiri datanya dari situs ini dan dari repositori publik (sumber dan lisensi di sel pertama). Seluruh notebook butuh sekitar 10 menit." note_en="No Google Drive needed: the notebook downloads its data from this site and from public repositories (sources and licences in the first cell). The whole notebook takes about 10 minutes." %}
