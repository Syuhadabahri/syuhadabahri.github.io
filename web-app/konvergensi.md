---
layout: page
permalink: /web-app/konvergensi/
title: "Night-light convergence explorer"
title_id: "Penjelajah konvergensi cahaya malam"
kicker: WEB APP · 01
kicker_id: WEB APP · 01
intro: "Are Indonesia's dim districts catching up with the bright ones? Pick a province or district and the page explains it for you."
intro_id: "Apakah kabupaten yang redup mengejar kabupaten yang terang? Pilih provinsi atau kabupaten, dan halaman ini menjelaskannya untukmu."
---

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="anonymous" referrerpolicy="no-referrer">
<figure class="cv-hero">
  <div class="cv-hl-bar cv-hl-src" role="group" aria-label="Years compared" hidden>
    <span class="cv-src-l"><span class="l-en">Compare</span><span class="l-id">Bandingkan</span></span>
    <button type="button" class="cv-chip on" data-hy="2013">VIIRS <small>2013 ↔ 2025</small></button>
    <button type="button" class="cv-chip" data-hy="dmsp">VIIRS + DMSP <small><span class="l-en">1990s ↔ 2025</span><span class="l-id">1990-an ↔ 2025</span></small></button>
    <label class="cv-hl-opt" hidden><span class="l-en">Start year</span><span class="l-id">Tahun awal</span> <select id="cv-hl-year"></select></label>
  </div>
  <div class="cv-hl-bar" role="group" aria-label="Map layers">
    <button type="button" class="cv-chip on" data-hl="dark"><span class="l-en">Night lights only</span><span class="l-id">Cahaya malam saja</span></button>
    <button type="button" class="cv-chip" data-hl="street"><span class="l-en">Street map + night lights</span><span class="l-id">Peta biasa + cahaya malam</span></button>
    <button type="button" class="cv-chip" data-hl="sat"><span class="l-en">Satellite photo + night lights</span><span class="l-id">Citra satelit + cahaya malam</span></button>
    <label class="cv-hl-opt"><input type="checkbox" id="cv-hl-lines" checked> <span class="l-en">District borders</span><span class="l-id">Batas kabupaten</span></label>
    <button type="button" class="cv-chip cv-present-btn" id="cv-present" title="Full screen; arrow keys or a clicker move through the steps"><span class="l-en">▶ Presentation mode</span><span class="l-id">▶ Mode presentasi</span></button>
    <label class="cv-hl-opt" hidden><span class="l-en">Light strength</span><span class="l-id">Kekuatan cahaya</span> <input type="range" id="cv-hl-op" min="0.2" max="1" step="0.05" value="0.9"></label>
  </div>
  <div class="cv-hero-box cv-heromap is-dark" id="cv-heromap" data-base="{{ '/assets/tiles/ntl/' | relative_url }}" data-lines="{{ '/assets/data/kabupaten-batas.geojson' | relative_url }}" data-dmsp="1992,1995,2000,2010">
    <span class="cv-hero-tag cv-hero-l">2013</span><span class="cv-hero-tag cv-hero-r">2025</span>
    <div class="cv-swipe" id="cv-swipe" tabindex="0" role="slider" aria-label="Compare 2013 and 2025" aria-valuemin="0" aria-valuemax="100"></div>
  </div>
  <figcaption><span class="l-en">Yearly night lights at full resolution (about 460 m): the start year left of the line, 2025 right of it. Years before 2012 are the older DMSP images converted by the dataset's authors to look like VIIRS. Drag the orange handle to compare, zoom in to see towns and industrial parks, and click a district to analyse it below. Yearly value = median of the 12 monthly images, so cloudy months do not dim it.</span><span class="l-id">Cahaya malam tahunan dalam resolusi penuh (sekitar 460 m): tahun awal di kiri garis, 2025 di kanannya. Tahun sebelum 2012 adalah citra DMSP lama yang diubah pembuat dataset agar mirip VIIRS. Geser tombol oranye untuk membandingkan, perbesar peta untuk melihat kota dan kawasan industri, dan klik kabupaten untuk menganalisisnya di bawah. Nilai tahunan = nilai tengah dari 12 citra bulanan, jadi bulan berawan tidak membuatnya redup.</span></figcaption>
</figure>
<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
<script src="{{ '/assets/js/convhero.js' | relative_url }}?v=6" defer></script>

<div id="conv-app" class="cv" data-src="{{ '/assets/data/conv-data.json' | relative_url }}?v=8">

<section class="cv-intro cv-intro-short">
  <p class="cv-lead"><span class="l-en">Satellites photograph Indonesia every night, and the brighter a district, the more is going on there. This page asks whether the dim districts are <b>catching up</b> with the bright ones, for all 514 districts, 2012–2025 (or 1992–2025 with the older DMSP satellites).</span><span class="l-id">Satelit memotret Indonesia setiap malam, dan makin terang sebuah kabupaten, makin ramai kegiatan di sana. Halaman ini menanyakan apakah kabupaten yang redup <b>mengejar</b> yang terang, untuk 514 kabupaten, 2012–2025 (atau 1992–2025 dengan satelit DMSP yang lebih tua).</span></p>
<div class="cv-src" role="group" aria-label="Data source">
  <span class="cv-src-l"><span class="l-en">Satellite data</span><span class="l-id">Data satelit</span></span>
  <button type="button" class="cv-chip on" data-src-pick="all">VIIRS <small>2012–2025</small></button>
  <button type="button" class="cv-chip" data-src-pick="long">VIIRS + DMSP <small>1992–2025</small></button>
</div>
<div class="cv-src cv-long-only" role="group" aria-label="Period">
  <span class="cv-src-l"><span class="l-en">Period</span><span class="l-id">Periode</span></span>
  <button type="button" class="cv-chip" data-per="1992-2025"><span class="l-en">Whole series</span><span class="l-id">Seluruh seri</span> <small>1992–2025</small></button>
  <button type="button" class="cv-chip" data-per="1992-2011"><span class="l-en">DMSP only</span><span class="l-id">DMSP saja</span> <small>1992–2011</small></button>
</div>
<div class="cv-focus">
  <label class="cv-q"><span class="l-en">Find a place</span><span class="l-id">Cari wilayah</span>
    <input id="cv-q" list="cv-list" autocomplete="off" placeholder="Kendal, Sorong, Papua Barat Daya…"></label>
  <datalist id="cv-list"></datalist>
  <button type="button" class="cv-btn" id="cv-go"><span class="l-en">Show</span><span class="l-id">Tampilkan</span></button>
  <label><span class="l-en">or a province</span><span class="l-id">atau provinsi</span> <select id="cv-prov"></select></label>
  <button type="button" class="cv-btn ghost" id="cv-clear"><span class="l-en">All of Indonesia</span><span class="l-id">Seluruh Indonesia</span></button>
  <p class="cv-try"><span class="l-en">Try:</span><span class="l-id">Coba:</span>
    <button type="button" class="cv-chip" data-try="Morowali — Sulawesi Tengah">Morowali <small><span class="l-en">nickel</span><span class="l-id">nikel</span></small></button>
    <button type="button" class="cv-chip" data-try="Sorong — Papua Barat Daya">Sorong <small><span class="l-en">slowing</span><span class="l-id">melambat</span></small></button>
    <button type="button" class="cv-chip" data-try="Kendal — Jawa Tengah">Kendal <small><span class="l-en">Java</span><span class="l-id">Jawa</span></small></button>
    <button type="button" class="cv-chip" data-try="Kota Administrasi Jakarta Pusat — DKI Jakarta">Jakarta Pusat <small><span class="l-en">already bright</span><span class="l-id">sudah terang</span></small></button>
    <button type="button" class="cv-chip" data-try="Papua Barat Daya (provinsi)">Papua Barat Daya <small><span class="l-en">province</span><span class="l-id">provinsi</span></small></button>
  </p>
  <p class="cv-qmsg" id="cv-qmsg" role="status"></p>
</div>

  <details class="cv-more"><summary><span class="l-en">How it works</span><span class="l-id">Cara kerja</span></summary>
  <p><span class="l-en">Satellites photograph Indonesia every night. The more homes, roads, shops and factories that are lit, the brighter a district looks from space. Economists use this light as a rough measure of economic activity, especially where other statistics are thin.</span><span class="l-id">Satelit memotret Indonesia setiap malam. Makin banyak rumah, jalan, toko, dan pabrik yang menyala, makin terang sebuah kabupaten terlihat dari angkasa. Para ekonom memakai cahaya ini sebagai ukuran kasar aktivitas ekonomi, terutama di daerah yang datanya minim.</span></p>
  <p><span class="l-en">This page asks one question: <b>are the districts that were dim catching up with the bright ones?</b> Economists call this convergence. Every number is recalculated in your browser for 514 districts and cities, 2012–2025.</span><span class="l-id">Halaman ini mengajukan satu pertanyaan: <b>apakah kabupaten yang dulu redup mengejar kabupaten yang terang?</b> Ekonom menyebutnya konvergensi. Semua angka dihitung ulang di browser untuk 514 kabupaten/kota, 2012–2025.</span></p>
  <ol class="cv-how">
    <li><b><span class="l-en">Pick a place.</span><span class="l-id">Pilih wilayah.</span></b> <span class="l-en">Type a province or district below, choose a province from the list, or click a district on the map or a dot in the chart.</span><span class="l-id">Ketik nama provinsi atau kabupaten di bawah, pilih provinsi dari daftar, atau klik kabupaten di peta atau titik di grafik.</span></li>
    <li><b><span class="l-en">Follow the <span class="cv-viirs-only">five</span><span class="cv-long-only">four</span> steps.</span><span class="l-id">Ikuti <span class="cv-viirs-only">lima</span><span class="cv-long-only">empat</span> tahapnya.</span></b> <span class="l-en">Each step explains what it measures, then describes what it finds for your place: where light grew, whether it is catching up, whether the gap is narrowing,<span class="cv-viirs-only"> whether industry is involved,</span> and who leads.</span><span class="l-id">Setiap tahap menjelaskan apa yang diukurnya, lalu menjabarkan temuannya untuk wilayahmu: di mana cahaya tumbuh, apakah ia mengejar, apakah jaraknya menyempit,<span class="cv-viirs-only"> apakah industri ikut berperan,</span> dan siapa yang memimpin.</span></li>
    <li><b><span class="l-en">Read the conclusion.</span><span class="l-id">Baca kesimpulannya.</span></b> <span class="l-en">The last tab puts all five steps together into one explanation.</span><span class="l-id">Tab terakhir menyatukan kelima tahap menjadi satu penjelasan utuh.</span></li>
    <li><b><span class="l-en">Change the settings.</span><span class="l-id">Ubah pengaturan.</span></b> <span class="l-en">Period, islands and data version. Every step follows.</span><span class="l-id">Periode, pulau, dan versi data. Semua tahap ikut berubah.</span></li>
  </ol>
  </details>
</section>

<details class="cv-settings"><summary><span class="l-en">Settings: period, islands, dry season</span><span class="l-id">Pengaturan: periode, pulau, musim kemarau</span></summary>
<div class="cv-controls">
  <label hidden><span class="l-en">Data</span><span class="l-id">Data</span>
    <select id="cv-data">
      <option value="all" data-en="VIIRS 2012–2025, all months, cloudy months filled" data-id="VIIRS 2012–2025, semua bulan, bulan berawan diisi">VIIRS 2012–2025, all months, cloudy months filled</option>
      <option value="dry" data-en="VIIRS 2012–2025, dry season only (May–Sep), raw" data-id="VIIRS 2012–2025, hanya kemarau (Mei–Sep), mentah">VIIRS 2012–2025, dry season only (May–Sep), raw</option>
      <option value="long" data-en="VIIRS + DMSP, 1992–2025, yearly" data-id="VIIRS + DMSP, 1992–2025, tahunan">VIIRS + DMSP, 1992–2025, yearly</option>
    </select></label>
  <label><span class="l-en">Start</span><span class="l-id">Awal</span> <select id="cv-start"></select></label>
  <label><span class="l-en">End</span><span class="l-id">Akhir</span> <select id="cv-end"></select></label>
  <label class="cv-check" id="cv-dry-l"><input type="checkbox" id="cv-dry"> <span class="l-en">VIIRS: dry season only (May–Sep), no cloud filling</span><span class="l-id">VIIRS: hanya musim kemarau (Mei–Sep), tanpa pengisian bulan berawan</span></label>
  <label class="cv-check"><input type="checkbox" id="cv-avg" checked> <span class="l-en">Average two years at each end</span><span class="l-id">Rata-rata dua tahun di tiap ujung</span></label>
  <label class="cv-check"><input type="checkbox" id="cv-nickel"> <span class="l-en">Leave out the 5 nickel districts</span><span class="l-id">Keluarkan 5 kabupaten nikel</span></label>
</div>
<div class="cv-isl" id="cv-isl" aria-label="Islands"></div>
</details>
<p class="cv-warn" id="cv-warn" role="status"></p>

<p class="cv-scope"><b id="cv-scope"></b> <span id="cv-busy" class="cv-busy" hidden>· <span class="l-en">computing…</span><span class="l-id">menghitung…</span></span></p>
<div class="cv-kpis" id="cv-kpis"></div>

<p class="cv-nowline"><span class="l-en">Now analysing:</span><span class="l-id">Sedang dianalisis:</span> <b id="cv-now"></b> <button type="button" class="cv-link cv-back" id="cv-back" hidden></button></p>
<div class="cv-cmp" id="cv-cmpwrap" hidden>
  <label><span class="l-en">Compare with up to 5 districts or provinces</span><span class="l-id">Bandingkan dengan sampai 5 kabupaten atau provinsi</span> <input id="cv-cq" list="cv-dlist" autocomplete="off" placeholder="Batang, Morowali, Jawa Tengah…"></label>
  <datalist id="cv-dlist"></datalist>
  <button type="button" class="cv-btn ghost" id="cv-cgo"><span class="l-en">+ Add</span><span class="l-id">+ Tambah</span></button>
  <button type="button" class="cv-link" id="cv-cclear" hidden><span class="l-en">× remove all comparisons</span><span class="l-id">× hapus semua pembanding</span></button>
  <span class="cv-qmsg" id="cv-cmsg" role="status"></span>
</div>
<div id="cv-cmpbox"></div>
<div class="cv-tools">
  <button type="button" class="cv-chip" id="cv-share"><span class="l-en">Copy link</span><span class="l-id">Salin link</span></button>
  <button type="button" class="cv-chip" id="cv-csv"><span class="l-en">Download CSV</span><span class="l-id">Unduh CSV</span></button>
  <button type="button" class="cv-chip" id="cv-png"><span class="l-en">Download image of this step</span><span class="l-id">Unduh gambar tahap ini</span></button>
  <span class="cv-toolmsg" id="cv-toolmsg" role="status"></span>
</div>
<nav class="cv-tabs" role="tablist" aria-label="Steps">
  <button type="button" role="tab" data-tab="map" class="on"><span class="cv-num sm">1</span><span class="l-en">Map</span><span class="l-id">Peta</span></button>
  <button type="button" role="tab" data-tab="beta"><span class="cv-num sm">2</span>Beta</button>
  <button type="button" role="tab" data-tab="gap"><span class="cv-num sm">3</span><span class="l-en">Gap</span><span class="l-id">Kesenjangan</span></button>
  <button type="button" role="tab" data-tab="ind" class="cv-viirs-only"><span class="cv-num sm">4</span><span class="l-en">Industry</span><span class="l-id">Industri</span></button>
  <button type="button" role="tab" data-tab="who"><span class="cv-num sm"><span class="cv-viirs-only">5</span><span class="cv-long-only">4</span></span><span class="l-en">Who</span><span class="l-id">Siapa</span></button>
  <button type="button" role="tab" data-tab="story"><span class="cv-num sm cv-fin">✓</span><span class="l-en">Conclusion</span><span class="l-id">Kesimpulan</span></button>
</nav>

<section class="cv-panel cv-card on" data-panel="map" role="tabpanel">
  <h3><span class="l-en">1 · Where did light grow?</span><span class="l-id">1 · Di mana cahaya tumbuh?</span></h3>
  <div class="cv-twocol">
  <div class="cv-explain"><b><span class="l-en">What this step shows</span><span class="l-id">Apa yang dijelaskan bagian ini</span></b><p><span class="l-en">Before measuring anything, we look. Each district is compared with its nearest neighbours: is it growing fast among fast neighbours (a hot spot, orange), slow among slow ones (a cold spot, blue), or different from its surroundings? Grey means the difference could be chance.</span><span class="l-id">Sebelum mengukur apa pun, kita melihat dulu. Setiap kabupaten dibandingkan dengan tetangga terdekatnya: apakah ia tumbuh cepat di antara tetangga yang juga cepat (hot spot, oranye), lambat di antara yang lambat (cold spot, biru), atau berbeda dari sekitarnya? Abu-abu berarti perbedaannya bisa saja kebetulan.</span></p></div>
  <div class="cv-find" id="cv-find-map"></div>
  </div>
  <div class="cv-controls cv-inline">
    <label><span class="l-en">Map</span><span class="l-id">Peta</span>
      <select id="cv-lisa">
        <option value="growth" data-en="Growth" data-id="Pertumbuhan">Growth</option>
        <option value="level" data-en="Final light density" data-id="Kepadatan cahaya akhir">Final light density</option>
      </select></label>
    <details class="cv-adv"><summary><span class="l-en">Advanced settings</span><span class="l-id">Pengaturan lanjutan</span></summary><div class="cv-adv-in">
    <label><span class="l-en">Neighbours for clusters</span><span class="l-id">Tetangga untuk klaster</span>
      <select id="cv-k"><option>4</option><option selected>5</option><option>6</option><option>8</option></select></label>
    <label><span class="l-en">Significance</span><span class="l-id">Signifikansi</span>
      <select id="cv-p">
        <option value="0.05">p &lt; 0.05</option>
        <option value="0.01">p &lt; 0.01</option>
        <option value="fdr" data-en="FDR 5% (multiple tests)" data-id="FDR 5% (uji berganda)">FDR 5% (multiple tests)</option>
      </select></label>
    </div></details>
  </div>
  <div class="cv-zoom"></div>
  <div id="cv-map" class="cv-map"></div>
  <div class="cv-legend" id="cv-maplegend"></div>
  <div class="cv-nbtab" id="cv-nbtab"></div>
  <p class="cv-pick"></p>
  <p class="cv-bridge"><span class="l-en">Growth bunches together in places. But are the districts that started dim the ones growing fastest?</span><span class="l-id">Pertumbuhan mengumpul di tempat tertentu. Tapi apakah kabupaten yang awalnya redup yang tumbuh paling cepat?</span></p>
  <button type="button" class="cv-next" data-go="beta"><span class="l-en">Next: 2 · Do dim districts grow faster? →</span><span class="l-id">Berikutnya: 2 · Apakah yang redup tumbuh lebih cepat? →</span></button>
</section>

<section class="cv-panel cv-card" data-panel="beta" role="tabpanel" hidden>
  <h3><span class="l-en">2 · Do dim districts grow faster?</span><span class="l-id">2 · Apakah yang redup tumbuh lebih cepat?</span></h3>
  <div class="cv-twocol">
  <div class="cv-explain"><b><span class="l-en">What this step shows</span><span class="l-id">Apa yang dijelaskan bagian ini</span></b><p><span class="l-en">This is beta convergence. Each dot is a district: how bright it was at the start (left to right) and how fast it grew (bottom to top). If the white line slopes down, districts that started dim grew faster, so the gap is closing. The steeper the slope, the faster it closes. With a province selected, the dashed line shows the national slope for comparison. The play button moves the dots year by year, and the chart below recomputes beta for each five-year window.</span><span class="l-id">Ini konvergensi beta. Setiap titik adalah satu kabupaten: seberapa terang di awal (kiri ke kanan) dan seberapa cepat tumbuh (bawah ke atas). Kalau garis putih menurun, kabupaten yang awalnya redup tumbuh lebih cepat, jadi kesenjangan menutup. Makin curam garisnya, makin cepat menutupnya. Saat provinsi dipilih, garis putus-putus menunjukkan kemiringan nasional sebagai pembanding. Tombol putar menggerakkan titik-titik dari tahun ke tahun, dan grafik di bawahnya menghitung ulang beta untuk tiap jendela lima tahun.</span></p></div>
  <div class="cv-find" id="cv-find-beta"></div>
  </div>
  <div class="cv-narrow"><div id="cv-scatter"></div><div class="cv-legend" id="cv-legend"></div>
  <div class="cv-time"><button type="button" class="cv-btn ghost" id="cv-play">▶</button><input type="range" id="cv-year" step="1" aria-label="Year"><b id="cv-yearlab"></b></div>
  <p class="cv-note" id="cv-time-cap"></p>
  <h4><span class="l-en">Beta in five-year windows</span><span class="l-id">Beta per jendela lima tahun</span></h4>
  <div id="cv-roll"></div>
  <p class="cv-note" id="cv-roll-cap"></p></div>
  <p class="cv-pick"></p>
  <p class="cv-bridge"><span class="l-en">Beta describes the average district. Is the distance between districts actually shrinking?</span><span class="l-id">Beta menggambarkan kabupaten rata-rata. Apakah jarak antarkabupaten benar-benar menyempit?</span></p>
  <button type="button" class="cv-next" data-go="gap"><span class="l-en">Next: 3 · Is the gap narrowing? →</span><span class="l-id">Berikutnya: 3 · Apakah jaraknya menyempit? →</span></button>
</section>

<section class="cv-panel cv-card" data-panel="gap" role="tabpanel" hidden>
  <h3><span class="l-en">3 · Is the gap narrowing?</span><span class="l-id">3 · Apakah jaraknya menyempit?</span></h3>
  <div class="cv-twocol">
  <div class="cv-explain"><b><span class="l-en">What this step shows</span><span class="l-id">Apa yang dijelaskan bagian ini</span></b><p><span class="l-en">Dim districts can grow faster and the gap can still stay wide. Here we measure the gap directly, year by year. The Gini runs from 0 (every district equally bright per km²) to 1 (all light in one district). Sigma is the spread of light per km². Lines that fall mean districts are becoming more alike (sigma convergence). The table below splits districts into four equal groups by light per km² at the start and at the end, and shows how many moved between groups.</span><span class="l-id">Kabupaten yang redup bisa tumbuh lebih cepat, tapi jaraknya tetap lebar. Di sini jaraknya diukur langsung, tahun demi tahun. Gini bernilai 0 (semua kabupaten sama terang per km²) sampai 1 (semua cahaya di satu kabupaten). Sigma adalah sebaran cahaya per km². Garis yang turun berarti kabupaten makin mirip (konvergensi sigma). Tabel di bawahnya membagi kabupaten menjadi empat kelompok sama besar menurut cahaya per km² di awal dan di akhir, lalu menunjukkan berapa yang berpindah kelompok.</span></p></div>
  <div class="cv-find" id="cv-find-gap"></div>
  </div>
  <div class="cv-grid2">
    <div>
      <h4><span class="l-en">Gini of light density (per km²)</span><span class="l-id">Gini kepadatan cahaya (per km²)</span></h4>
      <div id="cv-gini"></div>
    </div>
    <div>
      <h4><span class="l-en">Sigma: spread of log light density</span><span class="l-id">Sigma: sebaran log kepadatan cahaya</span></h4>
      <div id="cv-sigma"></div>
    </div>
  </div>
  <h4><span class="l-en">Who moved between groups: districts by quarter of light density</span><span class="l-id">Siapa berpindah kelompok: kabupaten menurut seperempat kepadatan cahaya</span></h4>
  <div class="cv-scrollx"><table class="cv-table cv-trans" id="cv-trans"></table></div>
  <p class="cv-note" id="cv-trans-cap"></p>
  <p class="cv-note"><span class="l-en">Shaded band = chosen period. Dry years can look brighter overall; see <a href="{{ '/articles/2026/fire-smoke-and-night-light/' | relative_url }}">fire, smoke and night light</a>.</span><span class="l-id">Pita terang = periode yang dipilih. Tahun kering bisa tampak lebih terang secara umum; lihat <a href="{{ '/articles/2026/api-asap-dan-cahaya-malam/' | relative_url }}">api, asap, dan cahaya malam</a>.</span></p>
  <p class="cv-bridge cv-viirs-only"><span class="l-en">If the gap is narrowing and growth clusters, what sits inside the clusters? One candidate is industry.</span><span class="l-id">Kalau jaraknya menyempit dan pertumbuhan mengelompok, apa yang ada di dalam klaster itu? Salah satu kandidatnya adalah industri.</span></p>
  <p class="cv-bridge cv-long-only"><span class="l-en">The gap is measured. So which districts are leading and which are left behind?</span><span class="l-id">Jaraknya sudah diukur. Lalu kabupaten mana yang memimpin dan mana yang tertinggal?</span></p>
  <button type="button" class="cv-next cv-long-only" data-go="who"><span class="l-en">Next: 4 · Who is leading, who is left behind? →</span><span class="l-id">Berikutnya: 4 · Siapa yang memimpin, siapa yang tertinggal? →</span></button>
  <button type="button" class="cv-next cv-viirs-only" data-go="ind"><span class="l-en">Next: 4 · Does industry light up its surroundings? →</span><span class="l-id">Berikutnya: 4 · Apakah industri menerangi sekitarnya? →</span></button>
</section>

<section class="cv-panel cv-card" data-panel="ind" role="tabpanel" hidden>
  <h3><span class="l-en">4 · Does industry light up its surroundings?</span><span class="l-id">4 · Apakah industri menerangi sekitarnya?</span></h3>
  <div class="cv-twocol">
  <div class="cv-explain"><b><span class="l-en">What this step shows</span><span class="l-id">Apa yang dijelaskan bagian ini</span></b><p><span class="l-en">NASA's fire satellites also see steady heat from smelters, gas flares and plants. This map compares the change in a district's industrial heat with the light growth of its neighbours (bivariate LISA). Orange: industry grew and the neighbours brightened. Pale orange: industry grew but the neighbours did not follow. Only the districts with industrial heat are tested.</span><span class="l-id">Satelit api NASA juga menangkap panas tetap dari smelter, flare gas, dan pabrik. Peta ini membandingkan perubahan panas industri suatu kabupaten dengan pertumbuhan cahaya tetangganya (LISA bivariat). Oranye: industrinya tumbuh dan tetangganya ikut terang. Oranye pucat: industrinya tumbuh tapi tetangganya tidak ikut. Hanya kabupaten yang punya panas industri yang diuji.</span></p></div>
  <div class="cv-find" id="cv-find-ind"></div>
  </div>
  <div class="cv-zoom"></div>
  <div id="cv-map2" class="cv-map"></div>
  <div class="cv-legend" id="cv-maplegend2"></div>
  <p class="cv-note" id="cv-bi-sum"></p>
  <p class="cv-pick"></p>
  <p class="cv-bridge"><span class="l-en">Which districts are leading and which are left behind?</span><span class="l-id">Kabupaten mana yang memimpin dan mana yang tertinggal?</span></p>
  <button type="button" class="cv-next" data-go="who"><span class="l-en">Next: 5 · Who is leading, who is left behind? →</span><span class="l-id">Berikutnya: 5 · Siapa yang memimpin, siapa yang tertinggal? →</span></button>
</section>

<section class="cv-panel cv-card" data-panel="who" role="tabpanel" hidden>
  <h3><span class="cv-viirs-only">5</span><span class="cv-long-only">4</span> · <span class="l-en">Who is leading, who is left behind?</span><span class="l-id">Siapa yang memimpin, siapa yang tertinggal?</span></h3>
  <div class="cv-twocol">
  <div class="cv-explain"><b><span class="l-en">What this step shows</span><span class="l-id">Apa yang dijelaskan bagian ini</span></b><p><span class="l-en">The numbers behind the patterns: which districts brightened the most and the least, measured as a multiple of their starting light (×2 = doubled). Across all of Indonesia, districts that started almost dark are left out of the ranking, so a near-zero start does not inflate the multiple.</span><span class="l-id">Angka di balik pola-pola tadi: kabupaten mana yang paling banyak dan paling sedikit bertambah terang, diukur sebagai kelipatan cahaya awalnya (×2 = dua kali lipat). Untuk seluruh Indonesia, kabupaten yang awalnya hampir gelap tidak diperingkat, supaya titik awal yang hampir nol tidak membesar-besarkan kelipatannya.</span></p></div>
  <div class="cv-find" id="cv-find-who"></div>
  </div>
  <h4 class="cv-who-h"><span class="l-en">Four kinds of district</span><span class="l-id">Empat jenis kabupaten</span></h4>
  <p class="cv-note"><span class="l-en">Each district is placed by two things: did it start dimmer or brighter than the middle district, and did it grow faster or slower than the middle district? Click a name to analyse it.</span><span class="l-id">Setiap kabupaten dikelompokkan menurut dua hal: apakah awalnya lebih redup atau lebih terang dari kabupaten tengah, dan apakah tumbuhnya lebih cepat atau lebih lambat dari kabupaten tengah. Klik nama untuk menganalisisnya.</span></p>
  <div class="cv-quad" id="cv-quad"></div>
  <h4 class="cv-who-h"><span class="l-en">Every district, from fastest to slowest</span><span class="l-id">Semua kabupaten, dari yang tercepat sampai terlambat</span></h4>
  <div id="cv-strip"></div>
  <div class="cv-grid2">
    <div><h4><span class="l-en">Fastest growth</span><span class="l-id">Tumbuh paling cepat</span></h4><table class="cv-table" id="cv-top"></table></div>
    <div><h4><span class="l-en">Slowest growth</span><span class="l-id">Tumbuh paling lambat</span></h4><table class="cv-table" id="cv-bot"></table></div>
  </div>
  <p class="cv-note" id="cv-whopos"></p>
  <p class="cv-pick"></p>
  <button type="button" class="cv-next" data-go="story"><span class="l-en">Next: the conclusion →</span><span class="l-id">Berikutnya: kesimpulan →</span></button>
</section>

<section class="cv-panel cv-card cv-story" id="cv-story" data-panel="story" role="tabpanel" hidden>
  <p class="cv-kicker"><span class="l-en">Conclusion</span><span class="l-id">Kesimpulan</span></p>
  <h3 id="cv-story-title"></h3>
  <div class="cv-story-grid">
    <div id="cv-story-body"></div>
    <figure><div id="cv-story-chart"></div><figcaption id="cv-story-cap"></figcaption></figure>
  </div>
  <h4 class="cv-lim-h"><span class="l-en">How sure can we be?</span><span class="l-id">Seberapa yakin?</span></h4>
  <ul class="cv-limits">
    <li><span class="l-en"><b>Light is a proxy, not GDP.</b> Smelters, gas flares and fires are very bright; farming is not.</span><span class="l-id"><b>Cahaya adalah proksi, bukan PDRB.</b> Smelter, flare gas, dan kebakaran sangat terang; pertanian tidak.</span></li>
    <li><span class="l-en"><b>Many tests at once.</b> With 514 districts, some clusters at p &lt; 0.05 appear by chance; choose FDR 5% in step 1 for strong claims.</span><span class="l-id"><b>Banyak uji sekaligus.</b> Dengan 514 kabupaten, sebagian klaster pada p &lt; 0,05 muncul karena kebetulan; pilih FDR 5% di tahap 1 untuk klaim yang kuat.</span></li>
    <li><span class="l-en"><b>Weather.</b> Cloudy and dry years shift the numbers; compare with the dry-season data in Settings.</span><span class="l-id"><b>Cuaca.</b> Tahun berawan dan tahun kering menggeser angka; bandingkan dengan data kemarau di Pengaturan.</span></li>
    <li><span class="l-en"><b>Small provinces.</b> Few districts give unstable beta and cluster results.</span><span class="l-id"><b>Provinsi kecil.</b> Kabupaten yang sedikit memberi hasil beta dan klaster yang tidak stabil.</span></li>
    <li><span class="l-en"><b>Patterns, not causes.</b> Nothing here proves why a district grew.</span><span class="l-id"><b>Pola, bukan sebab.</b> Tidak ada di sini yang membuktikan mengapa sebuah kabupaten tumbuh.</span></li>
  </ul>
  <div class="cv-endbtns">
    <button type="button" class="cv-next" data-go="map"><span class="l-en">Back to step 1 →</span><span class="l-id">Kembali ke tahap 1 →</span></button>
    <button type="button" class="cv-next" id="cv-pick-new"><span class="l-en">Choose another place ↑</span><span class="l-id">Pilih wilayah lain ↑</span></button>
  </div>
</section>

</div>

<div class="cv-stip" id="cv-stip" hidden></div>

<section class="cv-method">
<h2><span class="l-en">How it is computed</span><span class="l-id">Cara menghitung</span></h2>
<div class="l-en" markdown="1">

- **Data:** monthly VIIRS-like night-time lights (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)), summed within 514 districts with fixed boundaries, 2012–2025. The default version flags cloudy months (below 50% of the district's 13-month median, or zero) and fills them by interpolation; the other version uses only May–September months without filling.
- **VIIRS + DMSP (1992–2025):** the same dataset reaches back to 1992 by converting the older DMSP-OLS satellite images into VIIRS-like values with a neural network trained on 2013, then calibrating them to VIIRS for 2012–2013. The app uses the dataset's own district panel (mean of the monthly district sums each year) for 1992–2024, and the 2025 rasters summed with the same method, scaled to the panel. Before 2012 the light is a reconstruction from a coarser sensor that saturates in city centres, so treat early years and the 2011–2012 join with care. Industrial heat starts in 2012, so the industry step is hidden for this series.
- **Why the default start is 2013:** the dataset's authors convert older DMSP data into VIIRS-like values and use real VIIRS data from 2012 on (Cheng et al., 2026, *ESSD* 18:3449). VIIRS began observing around April 2012, so early-2012 values are likely not original VIIRS observations, and some districts (highland Papua) show 2012 values far above every later year. With a 2012 start beta is weaker (−0.0121 vs −0.0140) but still clearly below zero; you can still choose 2012.
- **Beta:** least-squares slope of annual log growth in light density on initial log density, with heteroskedasticity-robust (HC1) standard errors. Speed λ = −ln(1 + βT)/T and half-life = ln 2 / λ.
- **Sigma and Gini:** standard deviation of log light per km² (over the districts with light above zero in every year, so the set stays the same), and the Gini coefficient of light per km² (so a district's size does not count as inequality), across the selected districts each year.
- **Moran's I and LISA:** each district's 4–8 nearest neighbours (by map centroid), row-standardised. Global p-value from 999 permutations; local clusters from 9,999 conditional permutations, shown at p < 0.05, p < 0.01, or a 5% false discovery rate (Benjamini–Hochberg), which allows for running one test per district.
- **Bivariate LISA (VIIRS mode only):** a district's change in industrial heat detections (log of 1 + detections a year, end period minus start period; NASA FIRMS VIIRS static sources) against the average light growth of its neighbours. Only districts with industrial heat in the start or end period are tested; the rest are shown as not tested. "More heat, neighbours not brightening" marks industry whose growth has not shown up in the surrounding districts' light.
- **Limits:** light is a proxy, not GDP. Smelters, gas flares and fires are very bright; farming is not. Results are descriptive and say nothing about causes. A short write-up is in [Where Indonesia's night lights spread]({{ '/articles/2026/where-indonesias-night-lights-spread/' | relative_url }}).

</div>
<div class="l-id" markdown="1">

- **Data:** cahaya malam bulanan seri VIIRS-like (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)), dijumlahkan di dalam 514 kabupaten/kota dengan batas tetap, 2012–2025. Versi bawaan menandai bulan berawan (di bawah 50% median 13 bulan kabupaten itu, atau nol) lalu mengisinya dengan interpolasi; versi lain hanya memakai bulan Mei–September tanpa pengisian.
- **VIIRS + DMSP (1992–2025):** dataset yang sama menjangkau sampai 1992 dengan mengubah citra satelit DMSP-OLS yang lebih tua menjadi nilai mirip VIIRS memakai jaringan saraf yang dilatih pada 2013, lalu dikalibrasi ke VIIRS untuk 2012–2013. Aplikasi ini memakai panel kabupaten dari dataset itu sendiri (rata-rata jumlah cahaya bulanan tiap tahun) untuk 1992–2024, dan raster 2025 yang dijumlahkan dengan cara sama lalu disesuaikan ke panel. Sebelum 2012 cahayanya adalah rekonstruksi dari sensor yang lebih kasar dan jenuh di pusat kota, jadi baca tahun-tahun awal dan sambungan 2011–2012 dengan hati-hati. Data panas industri baru mulai 2012, jadi tahap industri disembunyikan untuk seri ini.
- **Kenapa tahun awal bawaan 2013:** pembuat dataset mengubah data DMSP lama menjadi nilai mirip VIIRS dan memakai data VIIRS asli mulai 2012 (Cheng et al., 2026, *ESSD* 18:3449). VIIRS mulai memotret sekitar April 2012, jadi nilai awal 2012 kemungkinan bukan pengamatan VIIRS asli, dan beberapa kabupaten (pegunungan Papua) punya nilai 2012 yang jauh di atas semua tahun sesudahnya. Kalau mulai dari 2012, beta lebih lemah (−0,0121 vs −0,0140) tapi tetap jelas di bawah nol; 2012 tetap bisa dipilih.
- **Beta:** kemiringan kuadrat terkecil dari pertumbuhan log kepadatan cahaya per tahun terhadap log kepadatan awal, dengan galat baku yang tahan heteroskedastisitas (HC1). Kecepatan λ = −ln(1 + βT)/T dan waktu paruh = ln 2 / λ.
- **Sigma dan Gini:** simpangan baku log cahaya per km² (dihitung pada kabupaten yang cahayanya di atas nol setiap tahun, supaya kelompoknya tetap sama), dan koefisien Gini cahaya per km² (supaya luas kabupaten tidak terhitung sebagai ketimpangan), di antara kabupaten yang dipilih pada tiap tahun.
- **Moran's I dan LISA:** 4–8 tetangga terdekat tiap kabupaten (berdasarkan titik tengah di peta), distandardisasi per baris. Nilai p global dari 999 permutasi; klaster lokal dari 9.999 permutasi bersyarat, ditampilkan pada p < 0,05, p < 0,01, atau false discovery rate 5% (Benjamini–Hochberg), yang memperhitungkan bahwa ada satu uji per kabupaten.
- **LISA bivariat (hanya mode VIIRS):** perubahan deteksi panas industri di suatu kabupaten (log dari 1 + deteksi per tahun, periode akhir dikurangi periode awal; sumber statis NASA FIRMS VIIRS) dibandingkan dengan rata-rata pertumbuhan cahaya tetangganya. Hanya kabupaten yang punya panas industri di periode awal atau akhir yang diuji; sisanya ditandai tidak diuji. "Panas naik, tetangga tidak ikut terang" menandai industri yang pertumbuhannya belum terlihat di cahaya kabupaten sekitarnya.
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

<script src="{{ '/assets/js/convapp.js' | relative_url }}?v=33" defer></script>
<script src="{{ '/assets/js/convpresent.js' | relative_url }}?v=3" defer></script>
