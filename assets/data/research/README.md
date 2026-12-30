# Data for the research notes

Processed data used by the Colab notebooks of the research notes on https://syuhadabahri.github.io.
Each notebook downloads what it needs from this folder and from public repositories, so no Google Drive is needed.

| File | What it is | Source and licence | Used by |
|---|---|---|---|
| `ntl_indonesia_districts_monthly.csv.gz` | Monthly night-time light summed within 514 districts, 2012–2025 (`regency, province, island, year, month, ntl_sum, n_pixel, area_km2`) | Computed from Cheng et al. (2026), monthly VIIRS-like NTL, HKU DataHub, [doi:10.25442/hku.31321315](https://doi.org/10.25442/hku.31321315), CC BY 4.0 | Night lights spread, Fire and smoke, KEK Kendal, EDGAR |
| `ntl_java_regencies_monthly.csv.gz` | Same, Java districts only, 2012–2025 | As above | KEK Kendal, EDGAR |
| `ntl_jawa_kabkota_1992_2024.csv` | Annual night light, Java districts, 1992–2024 (`sumber`: simulated = DMSP converted to VIIRS-like, viirs) | As above | KEK Kendal, EDGAR |
| `ntl_rings_grid.csv.gz` | Mean light in rings 0–3, 3–10, 10–20 km around the Kendal and Batang industrial parks, and in grid cells | As above | KEK Kendal, EDGAR |
| `ntl_globe_summary.json` | Yearly light totals in the box 95–141°E, 11°S–6°N, 1992–2024, from the globe script (step 1) | As above (annual rasters) | Night lights 1992–2024 |
| `pdrb_long_raw.csv`, `pdrb_long_layout.csv`, `pdrb_long_raw_all.csv`, `pdrb_long_layout_all.csv` | District GRDP (PDRB) tables read from the BPS books by the notebook's parse scripts (Java and all provinces) | BPS, *Produk Domestik Regional Bruto Kabupaten/Kota di Indonesia*, editions 2009–2013, 2013–2017, 2018–2022, 2021–2025 (bps.go.id). Numbers only; the PDFs are not redistributed. Cite BPS | KEK Kendal, EDGAR |
| `district_names_ntl_panel.csv` | `districtID` (BPS code) with the district and province names used in the night-light panel | Names from Indonesia514 | Fire and smoke |

Other data the notebooks download directly:

- Indonesia514 (QUARCS Lab, https://github.com/quarcs-lab/indonesia514): night-light district panels (`ntl/`, Cheng et al. CC BY 4.0 and Tang et al. CC0), EDGAR district panels (`edgar_ap/`, `edgar_n2o/`, JRC EDGAR CC BY 4.0) and district boundaries (`maps/`).
- NASA FIRMS VIIRS S-NPP 375 m fire detections, Indonesia, 2012–2025: https://github.com/Syuhadabahri/Data.
- Annual global night-light rasters (only if step 1 of the globe notebook is switched on): HKU DataHub, doi:10.25442/hku.31321315.
