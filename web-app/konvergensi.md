---
layout: page
permalink: /web-app/konvergensi/
title: "Night-light convergence explorer"
title_id: "Penjelajah konvergensi cahaya malam"
kicker: WEB APP · 01
kicker_id: WEB APP · 01
intro: "Are Indonesia's dim districts catching up with the bright ones? Pick a period, islands, and data version, and the numbers recompute in your browser for 514 districts."
intro_id: "Apakah kabupaten yang redup mengejar kabupaten yang terang? Pilih periode, pulau, dan versi data, lalu angkanya dihitung ulang di browser untuk 514 kabupaten/kota."
---

<div id="conv-app" class="cv" data-src="{{ '/assets/data/conv-data.json' | relative_url }}?v=3">

<div class="cv-controls">
  <label><span class="l-en">Data</span><span class="l-id">Data</span>
    <select id="cv-data">
      <option value="all" data-en="All months, cloudy months filled" data-id="Semua bulan, bulan berawan diisi">All months, cloudy months filled</option>
      <option value="dry" data-en="Dry season only (May–Sep), raw" data-id="Hanya kemarau (Mei–Sep), mentah">Dry season only (May–Sep), raw</option>
    </select></label>
  <label><span class="l-en">Start</span><span class="l-id">Awal</span> <select id="cv-start"></select></label>
  <label><span class="l-en">End</span><span class="l-id">Akhir</span> <select id="cv-end"></select></label>
  <label class="cv-check"><input type="checkbox" id="cv-avg" checked> <span class="l-en">Average two years at each end</span><span class="l-id">Rata-rata dua tahun di tiap ujung</span></label>
  <label class="cv-check"><input type="checkbox" id="cv-nickel"> <span class="l-en">Leave out the 5 nickel districts</span><span class="l-id">Keluarkan 5 kabupaten nikel</span></label>
</div>
<div class="cv-isl" id="cv-isl" aria-label="Islands"></div>
<p class="cv-warn" id="cv-warn" role="status"></p>

<div class="cv-kpis" id="cv-kpis"></div>
<p class="cv-note"><span class="l-en">Period:</span><span class="l-id">Periode:</span> <b id="cv-per"></b> <span id="cv-busy" class="cv-busy" hidden>· <span class="l-en">computing…</span><span class="l-id">menghitung…</span></span></p>

<div class="cv-grid2">
  <section class="cv-card">
    <h3><span class="l-en">Do dim districts grow faster? (beta convergence)</span><span class="l-id">Apakah yang redup tumbuh lebih cepat? (konvergensi beta)</span></h3>
    <p class="cv-sub"><span class="l-en">Each dot is a district. A downward white line means districts that started dim grew faster. Click a dot to find it on the map.</span><span class="l-id">Setiap titik adalah satu kabupaten. Garis putih yang menurun berarti kabupaten yang awalnya redup tumbuh lebih cepat. Klik titik untuk menemukannya di peta.</span></p>
    <div id="cv-scatter"></div>
    <div class="cv-legend" id="cv-legend"></div>
</section>
  <div class="cv-stack">
  <section class="cv-card">
    <h3><span class="l-en">Gini of total light, by year</span><span class="l-id">Gini total cahaya, per tahun</span></h3>
    <p class="cv-sub"><span class="l-en">0 = light spread equally across districts. Shaded band = chosen period.</span><span class="l-id">0 = cahaya tersebar merata di semua kabupaten. Pita terang = periode yang dipilih.</span></p>
    <div id="cv-gini"></div>
</section>
  <section class="cv-card">
    <h3><span class="l-en">Sigma: spread of log light density</span><span class="l-id">Sigma: sebaran log kepadatan cahaya</span></h3>
    <p class="cv-sub"><span class="l-en">A falling line means districts are becoming more alike (sigma convergence).</span><span class="l-id">Garis yang turun berarti kabupaten makin mirip satu sama lain (konvergensi sigma).</span></p>
    <div id="cv-sigma"></div>
</section>
  </div>
</div>

<section class="cv-card cv-wide">
    <h3><span class="l-en">Where do bright and dim districts cluster? (LISA)</span><span class="l-id">Di mana kabupaten terang dan redup mengelompok? (LISA)</span></h3>
    <div class="cv-controls cv-inline">
      <label><span class="l-en">Map</span><span class="l-id">Peta</span>
        <select id="cv-lisa">
          <option value="growth" data-en="Growth" data-id="Pertumbuhan">Growth</option>
          <option value="level" data-en="Final light density" data-id="Kepadatan cahaya akhir">Final light density</option>
          <option value="biheat" data-en="Industrial heat × neighbours' light growth (bivariate)" data-id="Panas industri × pertumbuhan cahaya tetangga (bivariat)">Industrial heat × neighbours' light growth (bivariate)</option>
        </select></label>
      <label><span class="l-en">Neighbours</span><span class="l-id">Tetangga</span>
        <select id="cv-k"><option>4</option><option selected>5</option><option>6</option><option>8</option></select></label>
      <label><span class="l-en">Significance</span><span class="l-id">Signifikansi</span>
        <select id="cv-p">
          <option value="0.05">p &lt; 0.05</option>
          <option value="0.01">p &lt; 0.01</option>
          <option value="fdr" data-en="FDR 5% (multiple tests)" data-id="FDR 5% (uji berganda)">FDR 5% (multiple tests)</option>
        </select></label>
    </div>
    <div id="cv-map" class="cv-map"></div>
    <div class="cv-legend" id="cv-maplegend"></div>
    <p class="cv-pick" id="cv-pick"></p>
</section>

<div class="cv-grid2">
  <section class="cv-card">
    <h3><span class="l-en">Fastest growth</span><span class="l-id">Tumbuh paling cepat</span></h3>
    <table class="cv-table" id="cv-top"></table>
</section>
  <section class="cv-card">
    <h3><span class="l-en">Slowest growth</span><span class="l-id">Tumbuh paling lambat</span></h3>
    <table class="cv-table" id="cv-bot"></table>
</section>
</div>
<p class="cv-note"><span class="l-en">Tables only rank districts whose starting light was above the bottom quartile of the selection, so a near-zero start does not inflate the multiple.</span><span class="l-id">Tabel hanya memeringkat kabupaten yang cahaya awalnya di atas kuartil terbawah pilihan, supaya titik awal yang hampir nol tidak membesar-besarkan kelipatannya.</span></p>

</div>

<section class="cv-method">
<h2><span class="l-en">How it is computed</span><span class="l-id">Cara menghitung</span></h2>
<div class="l-en" markdown="1">

- **Data:** monthly VIIRS-like night-time lights (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)), summed within 514 districts with fixed boundaries, 2012–2025. The default version flags cloudy months (below 50% of the district's 13-month median, or zero) and fills them by interpolation; the other version uses only May–September months without filling.
- **Why the default start is 2013:** the dataset's authors convert older DMSP data into VIIRS-like values and use real VIIRS data from 2012 on (Cheng et al., 2026, *ESSD* 18:3449). VIIRS began observing around April 2012, so early-2012 values are likely not original VIIRS observations, and some districts (highland Papua) show 2012 values far above every later year. With a 2012 start beta is weaker (−0.0121 vs −0.0140) but still clearly below zero; you can still choose 2012.
- **Beta:** least-squares slope of annual log growth in light density on initial log density, with heteroskedasticity-robust (HC1) standard errors. Speed λ = −ln(1 + βT)/T and half-life = ln 2 / λ.
- **Sigma and Gini:** standard deviation of log light per km², and the Gini coefficient of total light, across the selected districts each year.
- **Moran's I and LISA:** each district's 4–8 nearest neighbours (by map centroid), row-standardised. Global p-value from 999 permutations; local clusters from 9,999 conditional permutations, shown at p < 0.05, p < 0.01, or a 5% false discovery rate (Benjamini–Hochberg), which allows for running one test per district.
- **Bivariate LISA (as in GeoDa):** a district's change in industrial heat detections (log of 1 + detections a year, end period minus start period; NASA FIRMS VIIRS static sources) against the average light growth of its neighbours. Only districts with industrial heat in the start or end period are tested; the rest are shown as not tested. "More heat, neighbours not brightening" marks industry whose growth has not shown up in the surrounding districts' light.
- **Limits:** light is a proxy, not GDP. Smelters, gas flares and fires are very bright; farming is not. Results are descriptive and say nothing about causes. A short write-up is in [Where Indonesia's night lights spread]({{ '/articles/2026/where-indonesias-night-lights-spread/' | relative_url }}).

</div>
<div class="l-id" markdown="1">

- **Data:** cahaya malam bulanan seri VIIRS-like (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)), dijumlahkan di dalam 514 kabupaten/kota dengan batas tetap, 2012–2025. Versi bawaan menandai bulan berawan (di bawah 50% median 13 bulan kabupaten itu, atau nol) lalu mengisinya dengan interpolasi; versi lain hanya memakai bulan Mei–September tanpa pengisian.
- **Kenapa tahun awal bawaan 2013:** pembuat dataset mengubah data DMSP lama menjadi nilai mirip VIIRS dan memakai data VIIRS asli mulai 2012 (Cheng et al., 2026, *ESSD* 18:3449). VIIRS mulai memotret sekitar April 2012, jadi nilai awal 2012 kemungkinan bukan pengamatan VIIRS asli, dan beberapa kabupaten (pegunungan Papua) punya nilai 2012 yang jauh di atas semua tahun sesudahnya. Kalau mulai dari 2012, beta lebih lemah (−0,0121 vs −0,0140) tapi tetap jelas di bawah nol; 2012 tetap bisa dipilih.
- **Beta:** kemiringan kuadrat terkecil dari pertumbuhan log kepadatan cahaya per tahun terhadap log kepadatan awal, dengan galat baku yang tahan heteroskedastisitas (HC1). Kecepatan λ = −ln(1 + βT)/T dan waktu paruh = ln 2 / λ.
- **Sigma dan Gini:** simpangan baku log cahaya per km², dan koefisien Gini total cahaya, di antara kabupaten yang dipilih pada tiap tahun.
- **Moran's I dan LISA:** 4–8 tetangga terdekat tiap kabupaten (berdasarkan titik tengah di peta), distandardisasi per baris. Nilai p global dari 999 permutasi; klaster lokal dari 9.999 permutasi bersyarat, ditampilkan pada p < 0,05, p < 0,01, atau false discovery rate 5% (Benjamini–Hochberg), yang memperhitungkan bahwa ada satu uji per kabupaten.
- **LISA bivariat (seperti di GeoDa):** perubahan deteksi panas industri di suatu kabupaten (log dari 1 + deteksi per tahun, periode akhir dikurangi periode awal; sumber statis NASA FIRMS VIIRS) dibandingkan dengan rata-rata pertumbuhan cahaya tetangganya. Hanya kabupaten yang punya panas industri di periode awal atau akhir yang diuji; sisanya ditandai tidak diuji. "Panas naik, tetangga tidak ikut terang" menandai industri yang pertumbuhannya belum terlihat di cahaya kabupaten sekitarnya.
- **Batasan:** cahaya adalah proksi, bukan PDRB. Smelter, pembakaran gas, dan kebakaran tampak sangat terang; pertanian tidak. Hasilnya deskriptif dan tidak menjelaskan sebab. Tulisan singkatnya ada di [Ke mana cahaya malam Indonesia menyebar]({{ '/articles/2026/penyebaran-cahaya-malam-indonesia/' | relative_url }}).

</div>
</section>

<section class="cv-code" id="kode">
<h2><span class="l-en">Python code (Google Colab)</span><span class="l-id">Kode Python (Google Colab)</span></h2>
<p><span class="l-en">The same analysis as a notebook you can run, edit, and extend. It downloads the data from this site, so it runs as is. Change the settings cell (period, islands, data version, neighbours) and run all cells. Only numpy, pandas and matplotlib are needed. LISA clusters can differ by a few districts from the app because local p-values come from random permutations.</span><span class="l-id">Analisis yang sama dalam bentuk notebook yang bisa dijalankan, diubah, dan dikembangkan. Notebook ini mengunduh data dari situs ini, jadi bisa langsung jalan. Ubah sel pengaturan (periode, pulau, versi data, jumlah tetangga), lalu jalankan semua sel. Hanya butuh numpy, pandas, dan matplotlib. Klaster LISA bisa berbeda beberapa kabupaten dari aplikasi karena nilai p lokal berasal dari permutasi acak.</span></p>
<div class="cv-code-btns">
  <a class="btn" href="https://colab.research.google.com/github/Syuhadabahri/syuhadabahri.github.io/blob/main/assets/notebooks/konvergensi_colab.ipynb" target="_blank" rel="noopener"><span class="l-en">Open in Google Colab ↗</span><span class="l-id">Buka di Google Colab ↗</span></a>
  <a class="btn ghost" href="{{ '/assets/notebooks/konvergensi_colab.ipynb' | relative_url }}" download><span class="l-en">Download .ipynb</span><span class="l-id">Unduh .ipynb</span></a>
  <a class="btn ghost" href="{{ '/assets/notebooks/konvergensi_colab.py' | relative_url }}" download><span class="l-en">Download .py</span><span class="l-id">Unduh .py</span></a>
  <button type="button" class="btn ghost" id="cv-copy"><span class="l-en">Copy code</span><span class="l-id">Salin kode</span></button>
</div>
{% capture cvcode %}{% include convergence_colab.py %}{% endcapture %}
<pre class="cv-pre"><code id="cv-codetext">{{ cvcode | escape }}</code></pre>
</section>

<script src="{{ '/assets/js/convapp.js' | relative_url }}?v=4" defer></script>
