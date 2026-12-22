---
title: "Where Indonesia's night lights spread, 2012–2025"
summary: "A monthly map of 514 districts. Total light grew 2.6 times, Java's share fell, and the biggest jumps were in nickel-smelter districts."
kind: research
lang: en
ref: ntl-spread
---

*Summary:* Between 2012–13 and 2024–25, total night-time light across Indonesia's 514 districts grew 2.6 times. The growth was
not even. Districts outside Java grew faster, inequality in light across districts fell almost every year, and the largest
jumps came from a few districts where nickel smelters were built. This note summarises what came out of my code on monthly
night-light data.

{% include ntl-pixelmap.html %}

## What is measured

- **Data:** monthly VIIRS-like night-time lights from Cheng et al. (2026), January 2012 to December 2025 (168 months, about
  500 m resolution). Data from the HKU repository, [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315).
- **Units:** 514 districts (kabupaten/kota) with the same boundaries for every year. For each month, all pixel values inside a
  district are summed.
- **Clouds:** in the rainy season, clouds block the satellite and lights look dimmer. A district-month below 50% of its
  surrounding 13-month median, or zero, is flagged as cloudy. 18.4% of district-months were flagged; they are filled by linear
  interpolation (on a log scale) from the months around them.
- **Comparison:** annual values are monthly averages. Change is measured from the 2012–13 average to the 2024–25 average, so
  that one odd year does not drive the result.

The map below is the district version. Every number in this note comes from the same data as this map.

{% include ntl-timelapse.html %}

## Java is still the brightest, but its share is falling

**Java's share of total light fell from 59.4% to 55.9%.** Java's total light grew 2.5 times, the slowest of the seven island
groups. Sulawesi grew 3.4 times, Bali–Nusa Tenggara 3.3 times, and Maluku 5.9 times.

![Growth in total light by island group, 2012–13 to 2024–25](/assets/img/ntl/ntl-pulau-en.png)

**The result does not depend on how cloudy months are filled.** Using only dry-season months (May–September) with raw data,
Java's share falls even more, from 63% to 57%.

## Inequality across districts fell almost every year

**The Gini coefficient of night-time light across districts fell from 0.72 (2012) to 0.63 (2025).** The brightest 10% of
districts (51 districts) held 57% of all light at the start and 44% at the end. The Gini fell in 11 of 13 year-to-year steps;
it rose only in 2012→2013 and 2023→2024.

![Gini coefficient of night-time light across districts, 2012–2025](/assets/img/ntl/ntl-ketimpangan-en.png)

**Districts that started dim tended to grow faster.** The correlation between initial light density (light per km², in logs)
and its growth rate is −0.45 across 514 districts, and −0.68 using dry-season months only. In regional economics this looks
like *beta convergence*. The difference is that what is measured here is light, not GDP.

## The biggest jumps are in nickel districts

**The three fastest-growing districts are all nickel districts:** Morowali grew 46 times, South Halmahera 32 times, and Konawe
20 times. Central Halmahera grew about 90 times, but from a very dim start, so it falls outside the chart below. These
districts host nickel-processing estates: IMIP in Morowali, Obi Island in South Halmahera, Weda Bay in Central Halmahera, and
Morosi in Konawe.

![The ten districts with the fastest growth in light](/assets/img/ntl/ntl-kabupaten-en.png)

**Without the five nickel districts, the Maluku story changes, but the bigger story does not.** I recomputed everything
without Morowali, North Morowali, Konawe, South Halmahera, and Central Halmahera:

| | All districts | Without nickel districts |
|---|---|---|
| Maluku growth | 5.9× | 3.1× |
| Maluku's share of total light | 0.5% → 1.1% | 0.4% → 0.5% |
| Sulawesi growth | 3.4× | 3.0× |
| Gini across districts | 0.72 → 0.63 | 0.72 → 0.63 |

So the rise in Maluku's share comes almost entirely from nickel: South and Central Halmahera alone account for about 60% of
the added light in Maluku. Sulawesi still grows faster than Java without nickel, and the fall in the Gini is unchanged.

## Papua: growing, but the gap is not closing

**Light in Papua grew 2.8 times, the same as Kalimantan, but its share stayed at 0.9%.** Light per km² in Java was about 177
times Papua's in 2012, and about 175 times in 2025.

Some district figures close to home:

| District | Growth in light, 2012–13 to 2024–25 |
|---|---|
| Sorong Regency | 1.6× |
| Sorong City | 2.4× |
| Fakfak | 4.1× |
| Kendal (the SEZ I am studying) | 3.5× |
| Batang | 4.5× |
| National average | 2.6× |

Sorong Regency, home of the Sorong SEZ, grew the slowest in this table. This number cannot yet be read as an effect of the
SEZ, in either direction; my thesis uses a different method for that.

## Limits

- **Light is not the economy.** Smelters, gas flares, and fires look very bright; farming and services do not. Musi Rawas,
  for example, lost about 60% of its light from a large starting value. I have not checked why.
- **The first year of data.** Some highland districts in Papua (Nduga, Puncak, Intan Jaya) seem to go dark. Their 2012
  values are far above every later year, so this is most likely noise in the first year of data, not real darkness.
- **One odd year.** Total light fell 4.3% in 2022 and then rose 24.5% in 2023. A jump that size needs checking for a change
  in the data before it is used for any conclusion.
- **Descriptive, not causal.** This note shows *where* light grew, not *why*.

## How it was made

Everything runs in Python on Google Colab. The monthly world rasters are cut to an Indonesia box, then summed per district
with `rasterio` (the district map is turned into a zone raster once and reused for every month). Tables are handled with
`pandas` and `geopandas`.

There are two maps in this note. The **pixel map** (at the top) turns each month into one image 4,000 pixels wide (about
1.3 km per pixel at the equator) in web-map projection, with the same logarithmic brightness scale for every month. The images
are shown over a coastline layer with Leaflet. The **district map** is a single standalone HTML page: district boundaries are
simplified into SVG, and the monthly data is stored inside the page itself.

{% include research-code.html nb="penyebaran_cahaya_malam_colab.ipynb" code="ntl_spread.py" note_id="Data dibaca dari Google Drive saya; kalau ingin menjalankannya dengan akun lain, salin dulu file datanya ke Drive Anda (nama file tercantum di sel pertama)." note_en="The data are read from my Google Drive; to run it from another account, first copy the data files to your Drive (file names are listed in the first cell)." %}
