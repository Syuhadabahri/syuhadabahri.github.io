---
title: "Fire, smoke and night light: what two satellite datasets show together"
summary: "NASA FIRMS fire detections and monthly night light for 514 districts, 2012–2025. Smoke dims the lights, industrial heat confirms the nickel smelters, and dry years look brighter."
kind: research
lang: en
ref: fire-ntl
---

*Summary:* I matched 3.9 million satellite heat detections (NASA FIRMS, 2012–2026) to Indonesia's 514 districts and
compared them with monthly night-time light. Three things came out. Very large fires make districts look dimmer. New
industrial heat points to the same nickel districts that stood out in the light data. And dry, less cloudy years look
brighter across the whole country, including the 2023 jump.

{% include fire-ntl.html %}

## Two datasets, one satellite

- **Fires:** VIIRS S-NPP 375 m heat detections from [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/), 20 January 2012
  to 2 November 2026. Each detection has a type: vegetation fire, volcano, static heat source (industry, flares) or
  offshore. Low-confidence detections are dropped. The data is stored at
  [github.com/Syuhadabahri/Data](https://github.com/Syuhadabahri/Data).
- **Night light:** monthly MVNL (Cheng et al., [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315)),
  summed by district. Both come from VIIRS: the fires from the infrared channels, the light from the visible channel.
- **Matching:** 99.6% of detections fall inside one of the 514 districts; the rest are at sea or right on the coastline.
- **Light anomaly:** the month's log light minus that district's mean for the same year and for the same calendar month.
  0% means "as usual for that district, month and year". Cloud-affected months (below 50% of the 13-month median) are
  removed first.

## Smoke dims the lights, but only when there is a lot of fire

**During very large fires, district light falls.** In months with more than 1,000 vegetation-fire detections per
1,000 km², light averages 14.6% below usual (95%: −23.5% to −6.6%; 22 district-months). At 300–1,000 detections it is
3.9% below, though that range includes zero. September 2015 examples: Kapuas −40%, Pulang Pisau −20%, Ogan Komering Ilir −14%. The likeliest
explanation is thick smoke hiding town lights from the satellite.

**A little fire adds a little light,** about +2% at 3–30 detections per 1,000 km². In that range, district-months where the share
of detections made at night is above the median are slightly brighter (+2.2% vs +1.6%). This suggests the flames themselves are picked up as
light, but the effect is small.

**These numbers only became honest after cloudy months were removed.** My first version, with cloudy months still in,
gave much larger numbers:

| Fire detections per 1,000 km² per month | With cloudy months | Without cloudy months |
|---|---|---|
| 3–10 | +6.9% | +1.7% |
| 300–1,000 | −8.6% | −3.9% |
| above 1,000 | −29.3% | −14.6% |

The reason: fire months are dry months, and dry months are rarely cloudy. Part of "fire adds light" and "smoke takes it
away" was simply a clearer or cloudier sky. The shape of the pattern holds, but its size is about half.

## Industrial heat points to the nickel districts

**The fastest-brightening districts also show up in the heat data, a completely separate source.** These districts had
no industrial heat detections in 2013–14 and hundreds a year in 2024–25:

| District | Industrial heat detections per year, 2013–14 → 2024–25 | Multiple of night light |
|---|---|---|
| Konawe | 0 → 1,047 | 15.9× |
| Morowali | 0 → 963 | 48.8× |
| North Morowali | 0 → 347 | 23.3× |
| South Halmahera | 0 → 768 | 37.3× |
| Central Halmahera | 0 → 935 | 104.5× |
| Bojonegoro | 0 → 214 | 3.1× |
| Balangan | 0 → 505 | 3.5× |
| Paser | 0 → 418 | 1.8× |

The top five host the nickel-processing estates already seen in the
[previous note]({{ '/articles/2026/where-indonesias-night-lights-spread/' | relative_url }}). Bojonegoro is the Banyu Urip
oil field. Across the 73 districts with industrial heat, the change in heat detections and the change in light correlate
at 0.60.

**Not all heat is lit.** Paser gained 418 industrial heat detections a year, but its light rose only 1.8×, below the national
average; Balangan gained 505 and its light rose 3.5×, only a little above it. I have not identified those heat sources. In the other direction, Luwu Timur has the
most industrial heat detections of any district (20,563), but its heat was already there in 2012, so it adds nothing to
growth.

## Dry years look brighter

**Year-to-year national light growth follows the weather.** The change in the share of cloudy months and the growth in
total light correlate at −0.86 over 13 pairs of years. Each 1-point rise in the cloudy-month share goes with 0.8 points
less light growth.

| Year | Cloudy months | Vegetation-fire detections | Light growth (cloudy months cleaned) |
|---|---|---|---|
| 2015 (El Niño) | 9.3% | 812 thousand | +16.0% |
| 2016 | 18.7% | 102 thousand | −2.4% |
| 2019 (dry) | 5.5% | 395 thousand | +9.1% |
| 2020 | 13.5% | 75 thousand | −0.6% |
| 2022 (wet) | 28.7% | 45 thousand | −4.3% |
| 2023 (El Niño) | 16.4% | 217 thousand | +24.5% |

**The 2023 jump is most likely mostly weather.** In 2023, 82% of districts rose by more than 10%. A rise that widespread fits
a clearer sky better than a simultaneous economic boom. Removing cloudy months is not enough, and neither is using
dry-season months only (that version rose 34% in 2023), because an El Niño dry season is clearer than a normal one.

## A puzzle: Karo

The heat data records Mount Sinabung in Karo: volcano detections appear in 2014–2021, then stop. Yet Karo's light rose
sharply in 2023–2025, when there were no heat detections at all. So Karo's jump in light is not lava. I do not yet know
the cause.

## For my research

- **Smoky months need flagging,** like cloudy months, especially in Sumatra and Kalimantan.
- **Industrial heat can become a mask:** cells that are hot almost every month are removed from the light raster before
  summing, so factory light is not read as regional growth.
- **Comparisons across years have to account for weather.** Synthetic control compares districts in the same year, so
  weather they share is partly removed. That holds only if the comparison districts have a similar climate; for Kendal,
  donors along Java's north coast are safer than donors in Kalimantan.

*Correction, 30 December 2026:* the first version matched the detections to a coarser district boundary file (96.5% of
detections inside a district). The numbers above now come from the published code and the Indonesia514 boundaries
(99.6% inside). The main changes: Central Halmahera 57 → 935 and South Halmahera 316 → 768 industrial heat detections a
year, Balangan replaces Tabalong in the table, and the very-large-fire effect is −14.6% instead of −13.4%. The conclusions
do not change.

## Limits

- **The yearly correlation rests on only 13 pairs of years.** The direction is consistent, but the numbers can shift with
  new data.
- **Heat types come from NASA, not from field checks.** The type column is also missing for October–November 2026.
- **The light anomaly compares each district with itself,** so it shows short-term change, not level of development.
- **Descriptive, not causal.**

## How it was made

Python on Colab and on my machine: fire detections were matched to districts with a point-in-polygon test, summed per
district-month and joined to the night-light panel. Confidence intervals come from resampling districts (200 times).
The interactive map uses Leaflet; fires are shown per 0.1° cell (about 11 km) per month.

{% include research-code.html nb="api_asap_cahaya_malam_colab.ipynb" code="fire_ntl.py" note_id="Tidak perlu Google Drive: notebook mengunduh sendiri datanya dari situs ini dan dari repositori publik (sumber dan lisensi di sel pertama)." note_en="No Google Drive needed: the notebook downloads its data from this site and from public repositories (sources and licences in the first cell)." %}
