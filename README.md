# Maybe Malaria

Open Preview.html in a browser to view Horizon. The single-file preview includes the image, fonts and code. Live city search and weather require internet access. The examples and travel summaries work offline. The source site uses index.html over HTTP or HTTPS. Device location depends on browser permission and secure context.

The pause button stops scene motion. The site respects the device motion preference.

## Data and scope

- guidance.js matches selected city exceptions and country summaries from [UKHSA country recommendations](https://www.gov.uk/government/publications/malaria-prevention-guidelines-for-travellers-from-the-uk-2026/country-recommendations) dated 31 July 2026 and [WHO malaria-free status](https://www.who.int/teams/global-malaria-programme/elimination/countries-and-territories-certified-malaria-free-by-who). This is a limited, manually maintained snapshot. Review local guidance and current outbreak notices before travel.
- incidence.js contains 2020–2024 estimated malaria cases per 1,000 people at risk, from [WHO via World Bank](https://data.worldbank.org/indicator/SH.MLR.INCD.P3). [API snapshot](https://api.worldbank.org/v2/country/all/indicator/SH.MLR.INCD.P3?date=2020:2024&format=json&per_page=2000) updated 11 November 2026. Coverage includes 107 countries and territories with at least one estimate. Rates are national estimates, not personal probabilities.
- [Open-Meteo](https://open-meteo.com/) uses GeoNames for place search. Rounded coordinates are sent for weather. GPS alone cannot select a country rule. Ask for a city name. Checklist responses stay in memory and clear on close.
- [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) Black Marble 2016, 3 km color texture for Horizon. Night lights are decorative.
- Bricolage Grotesque and Manrope are bundled with their SIL Open Font License notices.
- Based on the [original project](https://github.com/marcussleongg/maybemalaria).

## Checks

Run `node checks.cjs` to check the rules, chart values and page references. Run `python3 preview.py` to regenerate the local preview after an edit. Do not include Preview.html or private backup folders in a deployment.

## Rendering Horizon

The desktop and phone loops are pre-rendered, silent H.264. The original 13,500 × 6,750 image is a build input only. Keep it and the tools folder out of the web release. On macOS with Homebrew, install ffmpeg and jpeg-turbo and run `bash tools/render.sh` from the project root. Then rebuild the portable preview. The on-screen video pauses outside the viewport, in a hidden tab. Reduced motion and data saver select a still until the viewer opts in.
