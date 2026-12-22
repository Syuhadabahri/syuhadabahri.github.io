---
title: "KEK Kendal: bright inside the fence, flat at the district level"
summary: "Night light, real GDP, synthetic control and event studies for the Kendal special economic zone. The impact is real, but it sits within 3 km of the park and disappears when counted by district."
kind: research
lang: en
ref: kek-kendal-ntl
place: Nagoya
---

*Summary:* This week I tested whether the Kendal special economic zone (KEK Kendal) changed the economy of Kendal Regency,
and whether night-time light (NTL) is the right yardstick. At the district level the answer is close to zero: Kendal's
real GDP has run about 3% above comparison regencies since 2021, still inside the placebo range. District night light does
not help, because its growth does not follow economic growth. The picture changes when I zoom in. Within 0–3 km of the
Kendal Industrial Park (KIK), light rose almost fivefold after 2016, far above comparable areas. The impact is real, but it
sits inside the fence of the park.

![Night light around KIK compared with comparison grid cells](/assets/img/kek-kendal/kendal-ring-ntl-en.png)

## Question and data

KIK opened in November 2016 and was designated a KEK in December 2019. My supervisor asked me to split the timeline into
phases: park open (2016–2019), KEK transition (2020) and full KEK (2021 onward).

- **Real district GDP:** BPS *PDRB Kabupaten/Kota di Indonesia*, editions 2009–2013 to 2021–2025, at constant 2010 prices,
  chained back to 2009 with constant-2000 growth rates.
- **Night light, three sources:** the annual VIIRS file I have used from the start, the HKU monthly VIIRS-like panel
  (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)), and the Global Nighttime Light
  Dataset (LACC product, 1992–2022).
- **Night light by ring:** mean light within 0–3, 3–10 and 10–20 km of KIK, plus 3,981 grid cells of similar size as
  comparisons, 2012–2024.

## 1. Night light tracks how big an economy is, not how fast it grows

![Correlation of night light with real GDP, levels and growth](/assets/img/kek-kendal/ntl-pdrb-korelasi-en.png)

**In levels, night light and real GDP move together.** Across 77 regencies in Java the correlation is 0.86–0.87 in 2016,
the same for all three sources.

**In growth, the link disappears.** The correlation of 2012→2022 growth is only 0.14 (old file), 0.10 (VIIRS-like) and
−0.04 (GNLD-LACC). Take Kendal: its district light rose 156% over 2016–2024, close to the Java median (147%), which ranks it
only 30th of 74. Its real GDP rose 42%, ranking 9th.

**The VIIRS series overstate how fast light grows.** Total light in Java's regencies rose 2.1 times over 2012–2022 in
VIIRS, 1.6 times in GNLD-LACC, while real GDP rose 1.5 times. The darkest places brightened fastest (correlation of light
growth with initial brightness −0.63), which looks more like rural electrification than economic growth.

**As a result, night light is too noisy for an effect the size of a KEK.** In the Kendal synthetic control, the spread of
placebo effects is 15–23% for night light and 1–3% for real GDP.

## 2. District-level effect: positive, small, not yet significant

![Gap between Kendal's real GDP and other Java regencies](/assets/img/kek-kendal/kendal-pdrb-event-en.png)

**Before 2016, Kendal moves with the other regencies.** In a regression with regency and year fixed effects and 62 Java
regencies as comparisons, Kendal's gap before the park opened never exceeds 0.6%.

**Afterwards the gap grows slowly:**

| Phase | Real GDP gap | Placebo p |
|---|---|---|
| Park open, 2016–2019 | +0.3% | 0.79 |
| KEK transition, 2020 | +1.1% | 0.62 |
| Full KEK, 2021–2025 | +3.2% | 0.29 |

By year, the gap reaches +3.6% in 2024 and +6.1% in 2025 (p = 0.13), but the 2025 figure is still very preliminary. With
province-by-year fixed effects the full-KEK phase is +2.7%. The comparison group leaves out Kendal's neighbours, hosts of
other KEKs, and oil, gas and refinery regencies (Cilacap, Bojonegoro, Indramayu, Bangkalan, Tuban). Because only one
regency is treated, p comes from giving Kendal's dummies to each comparison regency in turn.

**Synthetic control tells the same story: about +2%, not yet significant.** The donors are 59 Java regencies, without
oil, gas and refinery regencies (Cilacap, Bojonegoro, Indramayu, Bangkalan, Tuban, Blora) and without Ciamis, whose GDP
fell 27% in 2012 when Pangandaran was split off.

| Synthetic control, real GDP 2017–2025 | Effect | Placebo p |
|---|---|---|
| Standard (weights ≥ 0, summing to 1), 2009–2016 pre-period | +2.2% | 0.08 |
| Negative weights (ridge) | +2.0% | 0.15 |
| Ridge, weights forced to sum to 1 | +1.6% | 0.17 |
| Equal weights on all donors (plain DiD) | +1.8% | 0.22 |
| 2013–2016 pre-period only | +1.6 to +2.0% | 0.13–0.18 |
| Without 2025 (still preliminary) | +1.8% | 0.12 |

*Correction, 22 December 2026:* the first version of this note reported +7% (p = 0.08). That figure came from oil and gas
donors and from 2009–2012 GDP spliced on from the base-2000 series. I have also changed how I read the negative weights.
With 59 donors and only 8 pre-period years, standard SCM already fits almost perfectly, and many weight combinations fit
equally well. Ridge then spreads the weight almost evenly over all donors (the negative weights sum to −0.18, and all
weights sum to 0.98, not 1). So negative weights do not solve the real problem: too many donors for too few years.

**Across all industrial KEKs in Indonesia, the average effect is small too.** A Callaway–Sant'Anna event study with about
390 never-designated districts as comparisons gives +1.1% outside oil and gas districts (p = 0.64). Dating Kendal from
2017 (KIK has operated since November 2016) instead of the 2019 regulation gives +1.2% (p = 0.58). The
de Chaisemartin–D'Haultfœuille diagnostic finds zero negatively weighted cells. With that many comparisons, the
negative-weights problem of two-way fixed effects does not arise. In my earlier runs it showed up only when the
never-designated districts were dropped from the comparison group (15–18 negatively weighted cells, all of them late
years of Sei Mangkei, MBTK and Bitung).

## 3. Inside the fence: light at KIK rose almost fivefold

**The 0–3 km circle around KIK brightened far faster than areas that started at similar brightness.** Its light index went
from 100 (2016) to 494 (2024). The median of 1,051 comparison cells reached 237.

| Area | Mean 2021–2024 vs 2012–2016 | Gap to median comparison | Percentile | p |
|---|---|---|---|---|
| Park core, 0–3 km | +277% | +61% | 94 | 0.06 |
| Ring 3–10 km | +71% | −16% | 23 | 0.77 |
| Ring 10–20 km | +58% | −17% | 21 | 0.79 |

**Before the park opened, KIK did not stand out.** A placebo in time (2014–2016 against 2012–2013) gives −6% (p = 0.66).

**No spillover is visible.** The 3–10 km and 10–20 km rings grew more slowly than their comparisons.

**This explains the flat district-level results.** A 3 km radius covers about 28 km², roughly 3% of Kendal's area
(1,008 km²). A surge in an area that small is drowned out by the rest of the regency growing at an ordinary pace.

## 4. Semarang City grew faster than Kendal

**Semarang City's real GDP ran 9.2% above its comparisons in the full-KEK phase, almost three times Kendal's gap.** Batang
ran 3.6% above. Part of the activity linked to KIK (logistics, the port, services) may be booked in Semarang, or Semarang
may be growing for its own reasons. This data cannot yet tell the two apart. The emissions data shows no sign that KIK's
emissions are booked in Semarang; see my [note on emissions in the three districts](/articles/2026/three-districts-one-power-plant-edgar/).

## For my research

- **Main district-level outcome: real GDP.** Night light stays, but at the scale of the zone (rings), not the district.
- **Synthetic control needs a clean donor pool,** without oil, gas, refinery and newly split regencies, whose GDP follows
  oil and gas prices and output or boundary changes. The pre-period also has to be long relative to the number of donors.
- **Next steps:** a grid-cell synthetic control for the park core; testing Semarang City against comparable cities; and
  built-up area and Sentinel-5P NO₂ as other local outcomes.

## Limits

- **p = 0.06 for the park core is not below 0.05.** With over a thousand comparison cells the result is fairly strong,
  but not settled.
- **I have not yet mapped where the comparison cells are.** Some may be other industrial zones that also lit up, which
  would make KIK's effect look smaller than it is.
- **The 2023 jump in light shows up in almost every series.** In my [note on fire and night light](/articles/2026/fire-smoke-and-night-light/)
  I found that dry years look brighter, so the 2023–2024 figures need care.
- **One regency, one park.** These results do not yet generalise to other KEKs.
- **The BPS population series breaks in 2020,** when it was aligned with the 2020 Census, so I have not used GDP per
  capita yet.

## How it was made

Python. GDP was read from BPS PDFs with pdfplumber and pdftotext. Synthetic control with an intercept (weights ≥ 0,
summing to 1), a ridge version that allows negative weights (λ chosen by cross-validation), a ridge version summing to 1,
and equal weights. Fixed-effects regressions with placebo inference across
regencies. A Callaway–Sant'Anna event study with randomisation inference (999 draws) and the
de Chaisemartin–D'Haultfœuille weight diagnostic. The ring analysis compares the change in log light with grid cells whose
2012–2016 brightness is half to twice that of KIK.

{% include research-code.html nb="kek_kendal_ntl_colab.ipynb" code="kek_kendal_scm.py" n="19" note_id="Data dibaca dari Google Drive saya; kalau ingin menjalankannya dengan akun lain, salin dulu file datanya ke Drive Anda (nama file tercantum di sel pertama). Seluruh notebook butuh sekitar 15 menit." note_en="The data are read from my Google Drive; to run it from another account, first copy the data files to your Drive (file names are listed in the first cell). The whole notebook takes about 15 minutes." %}
