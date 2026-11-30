# Sources and open issues

Every URL below is a page retrieved during research. Values marked (page) were read on that page; (calc) means our arithmetic from sourced inputs.

## Cited sources
- **EPA, Greenhouse Gas Emissions from a Typical Passenger Vehicle.** About 400 g CO2/mile, 22.2 mpg, about 11,500 miles/year, 4.6 metric tons CO2/year (page). https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle
- **EPA, GHG Equivalencies Calculator: Calculations and References.** 8,887 g CO2 per gallon of gasoline (consistent with 400 g/mile at 22.2 mpg). https://www.epa.gov/energy/ghg-equivalencies-calculator-calculations-and-references
- **EPA GHG Emission Factors Hub 2025 (PDF).** Table 1: natural gas 53.06 kg CO2/mmBtu. Table 10: bus 0.066 kg CO2 per passenger-mile (bus passenger-miles from FHWA Highway Statistics); passenger car 0.297 kg CO2 per vehicle-mile (page). https://www.epa.gov/system/files/documents/2025-01/ghg-emission-factors-hub-2025.pdf
- **EPA, eGRID 2023 Summary Data.** 771.5 lb CO2/MWh = 0.350 kg CO2/kWh. https://epa.gov/egrid/summary-data
- **U.S. EIA, Electricity in the United States.** Fossil fuels about 58% of 2025 generation (natural gas about 41%, coal about 17%) (page). https://www.eia.gov/Energyexplained/Electricity/Electricity-in-the-Us.Php
- **Our World in Data (Ritchie), Focus on what you eat, not whether your food is local.** Beef about 60, peas 1 kg CO2e per kg stated in text; poultry 6 and pork 7 read from the article's chart summary; food is about one quarter of global emissions; transport is under 1% of beef's footprint. Based on Poore & Nemecek (2018), Science 360(6392):987-992. https://ourworldindata.org/food-choice-vs-eating-local
- **Our World in Data, United States CO2 country profile.** 14.5 tonnes CO2 per person in 2025, territorial (produced within U.S. borders; not adjusted for traded goods). https://ourworldindata.org/co2/country/united-states
- **Friedlingstein et al. (2026), Global Carbon Budget 2025, Earth System Science Data 18, 3211-3288, doi:10.5194/essd-18-3211-2026.** 2015-2024: atmosphere 5.6 GtC/yr (50% of emissions), ocean 3.2 GtC/yr (29%), land 2.4 GtC/yr (21%); climate change reduces the land and ocean sinks by 25% and 7.1% (page). https://essd.copernicus.org/articles/18/3211/2026/
- **IPCC AR6 WGI Chapter 5.** CO2 increase 1900-2019 at least 10x faster than in the last 800,000 years (high confidence). https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-5/
- **NOAA Arctic Report Card 2024, Arctic Terrestrial Carbon Cycling,** doi:10.25923/0gpp-mn10. https://repository.library.noaa.gov/view/noaa/66867/noaa_66867_DS1.pdf
- **NOAA Arctic Report Card, Permafrost and the Global Carbon Cycle.** https://arctic.noaa.gov/?p=629
- **U.S. FTA (2010), Public Transportation's Role in Responding to Climate Change.** Bus 33% lower GHG per passenger mile than a single-occupancy vehicle; used as the high-end bus estimate. https://www.transit.dot.gov/sites/fta.dot.gov/files/docs/PublicTransportationsRoleInRespondingToClimateChange2010.pdf?draft=live
- **Home Water Works, showers.** 7.8 min, 2.1 gal/min. https://home-water-works.org/indoor-use/showers
- **Virginia Tech Extension (DOE-based) appliance wattages:** laptop 50 W, PC 120 W, monitor 150 W, heater 750-1500 W. https://www.pubs.ext.vt.edu/2901/2901-9014/2901-9014.html
- **FirstEnergy appliance wattages:** LED 60-in TV 88 W, PS5 180 W. https://firstenergycorp.com/content/dam/customer/get-help/files/savingenergy/Understanding-Electricity-Use-Cost-MD.pdf

## What changed since the first version (verified on primary pages)
- Car: 0.400 kg/mile (was 0.404). Drive alone is 3.20 kg for 8 miles.
- Bus: 0.53 kg for 8 miles from the EPA Hub (was 2.17 from FTA). The FTA estimate (about 2.1 kg) is kept as the high end because the true figure depends on how full the bus is.
- Food: chicken 6 and plant option (peas) 1 kg CO2e/kg, from the Our World in Data article. This replaced tofu, whose per-kg value I could not find on a page I could read.
- Natural gas factor (53.06) and fossil share (58%) are now confirmed on primary pages.
- Added a per-person benchmark: about 40 kg CO2/day (14.5 t/year).

## Remaining caveats (be honest about these on the site and when presenting)
1. **Modeled values.** Shower energy assumes a 65 F temperature rise and an 80% efficient gas heater. Electricity values multiply typical appliance wattage by hours. Both are labeled as estimates.
2. **Food is by weight, not protein.** A 113 g (quarter-pound) serving is our assumption. Peas are far lower per kg of food, but a pea serving would normally weigh more than a patty.
3. **Poultry (6) was read from the article's chart summary,** not stated in a sentence. Glance at the chart on the page to confirm. The chart's raw data file could not be downloaded in this environment.
4. **Corrigendum.** The Global Carbon Budget 2025 page says a corrigendum has been published. I confirmed the 50/29/21 split on the page but did not read the corrigendum. Skim it before presenting.
5. **Benchmark is not apples to apples.** 40 kg/day is all-sector territorial CO2 per person; our day covers only part of life.
6. **Not included because no source was found:** same-day delivery shopping, streaming data-center emissions, takeout delivery. Add only with a source.
7. **Course-specific content.** I do not have your lecture materials. If your instructor expects particular reservoir sizes, flux values, or terminology from class, someone on the team should add them to `data.js`.
