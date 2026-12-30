---
title: "Three districts, one power plant: what EDGAR emissions data can and cannot see"
summary: "EDGAR emissions for Kendal, Batang and Semarang City, 2000–2025. The Batang coal plant shows up at once; the hundreds of factories in the Kendal Industrial Park do not."
kind: research
lang: en
ref: edgar-kendal
place: Nagoya
---

*Summary:* I wanted to know whether the factories in the Kendal Industrial Park (KIK) leave a trace in emissions data.
They do not. EDGAR emissions for Kendal, Batang and Semarang City pick up only one large new source: the 2 × 1,000 MW
Batang coal power plant, which began commercial operation in August 2022. Kendal's emissions rise slowly, in line with
their old trend, while night light inside the park rose almost fivefold. Nor did the emissions "move" to Semarang City.
My conclusion: EDGAR is not suited to measuring the impact of a light-industry zone like KIK.

![N₂O, SO₂ and black carbon in Batang, Kendal and Semarang City](/assets/img/edgar-kendal/emisi-tiga-kabupaten-en.png)

## Data

- **Emissions:** EDGAR, from the European Commission's Joint Research Centre, summed to the boundaries of Indonesia's 514
  districts. N₂O from EDGAR 2026 GHG (2000–2025); SO₂, NOₓ, CO and black carbon (BC) from EDGAR v8.1 Air Pollutants
  (2000–2022). All under CC BY 4.0. The values are monthly densities (tonnes/km²/month), which I sum by year.
- **Districts:** Kendal, Batang (the neighbour to the west, home of the Batang power plant and the Batang Integrated
  Industrial Park), and Semarang City (the neighbour to the east, right on KIK's border). For Kendal alone I also have
  NOₓ and CO.
- **Benchmarks:** night light within 0–3 km of KIK and Kendal's real GDP from BPS, from my research note
  [on KEK Kendal](/articles/2026/kek-kendal-bright-inside-the-fence/).
- **Left out on purpose:** fossil CO₂ (IEA-EDGAR) and total greenhouse gases (GWP100). Their licence does not allow
  public redistribution. Their pattern matches N₂O below: a large jump in Batang in 2022 and none in Kendal.

## The Batang power plant: proof that EDGAR can see a new source

**Batang's N₂O almost doubled in one year.** Its index (2016 = 100) was 109 in 2021 and 200 in 2022, then stayed near 190
through 2025. The timing matches the 2 × 1,000 MW Batang plant at Ujungnegoro, Kandeman, which reached commercial
operation on 15 August 2022 (unit 1) and 31 August 2022 (unit 2).

**So EDGAR does record new point sources, as long as they are big enough.** This works as a positive control: if EDGAR
shows nothing in Kendal, it is not because the data is blind to change altogether.

## Kendal: flat, while the park lit up

![Night light at KIK compared with Kendal's emissions and real GDP](/assets/img/edgar-kendal/kendal-cahaya-vs-emisi-en.png)

**Kendal has no single year with an emissions jump.** From 2016 to the last year of data, NOₓ rose 17% (to 2022), N₂O
14% (to 2025), and CO fell 30% (to 2022). Over the same years Kendal's real GDP rose 54% and night light within 0–3 km of
KIK went from an index of 100 to 494.

**Kendal's yearly emissions growth barely follows its GDP.** Correlation of yearly growth with real GDP, 2010–2022
without 2020: NOₓ 0.25, N₂O −0.06, CO −0.06.

## Did the emissions move to Semarang?

KIK sits in Kaliwungu, at Kendal's eastern edge, right against the Semarang City border. EDGAR's grid is 0.1° (about
11 km), so I suspected that the park's emissions might be split into Semarang City.

| Change, mean 2021–last year vs 2012–2016 | Batang | Kendal | Semarang City |
|---|---|---|---|
| N₂O (to 2025) | +69% | +11% | +20% |
| SO₂ (to 2022) | −5% | 0% | +5% |
| Black carbon (to 2022) | −48% | −38% | −15% |

**The data does not support that idea.** Semarang City shows no jump after the park opened; it rises gradually, as before
2016. The only jump is in Batang, and that is the power plant.

## Why the park's factories do not show

I cannot confirm this yet, but three explanations fit the data:

1. **EDGAR spreads national emissions onto the map with proxies.** For most sectors each district's share barely changes
   from year to year. In the 514-district N₂O panel, once the national trend is removed, only 0.4% of the variation is left
   for industrial processes, 3% for agriculture and 5% for transport. Kendal's industrial-process N₂O rose 65% over
   2016–2025, exactly like the national figure (64%).
2. **Only large point sources are really mapped.** Industrial combustion is the only N₂O sector with real local
   variation (94%). Yet in that sector Kendal grew more slowly than the country (+14% vs +51%), and a synthetic control
   finds no effect (−4%, p = 0.87).
3. **Electricity emissions are booked at the power plant, not the factory.** Light factories on the PLN grid move their
   emissions to coal plants, including Batang.

## One oddity: a common jump in 2022

**SO₂ and NOₓ rose together in all three districts in 2022:** SO₂ +12% (Batang), +18% (Kendal), +28% (Semarang
City); NOₓ +6%, +9% and +14%. Black carbon barely moved (+0.4%, +1%, +3%). A simultaneous rise in three districts with different economies looks more like a
method change in the last year of v8.1 than real activity. Stranger still, Batang's SO₂ rose only 12% in the year a
2,000 MW coal plant came online. My guess is that the v8.1 air-pollutant series does not yet include the plant, while the
2026 greenhouse-gas series does.

*Correction, 30 December 2026:* the first version of this note reported black carbon as −10%, +1% and +11% (table) and
+6%, +9% and +14% in 2022. Those numbers were NOₓ: the downloaded file labelled black carbon held the NOₓ series.
Recomputed from the district EDGAR panels in the public Indonesia514 repository, black carbon fell 48% (Batang), 38%
(Kendal) and 15% (Semarang City), and rose only 0–3% in 2022. The conclusions do not change.

## For my research

- **I will not use EDGAR as a main outcome** for the impact of KEK Kendal. At most it shows why proxy-allocated emissions
  data does not suit the evaluation of a zone.
- **Sentinel-5P NO₂ is still worth trying,** because it is a direct satellite measurement, not an inventory. It starts in
  2018, so it fits the phase after the KEK designation (December 2019).
- **Batang cannot serve as a comparison district for emissions after 2022.** The plant dominates its whole series.

## Limits

- **Only three districts.** No statistical test; this is a descriptive comparison.
- **All-sector totals only** for the three districts. I have a sector panel only for N₂O.
- **The methods guide of the atlas I used is a scanned document,** so I have not read the district allocation method
  directly.

## How it was made

Python. Monthly emission densities summed by year, turned into an index with 2016 = 100, and compared with the
2012–2016 mean. Sector variation is the share of variation in log emissions left after removing district and year
effects. The Batang plant's operation dates come from Bhimasena Power Indonesia and PLN reporting (August 2022).

{% include research-code.html nb="edgar_tiga_kabupaten_colab.ipynb" code="edgar_kendal.py" n="16" note_id="Tidak perlu Google Drive: notebook mengunduh sendiri datanya dari situs ini dan dari repositori publik (sumber dan lisensi di sel pertama). Seluruh notebook butuh sekitar 10 menit." note_en="No Google Drive needed: the notebook downloads its data from this site and from public repositories (sources and licences in the first cell). The whole notebook takes about 10 minutes." %}
