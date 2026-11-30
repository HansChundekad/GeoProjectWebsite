/* A Day in Your Carbon Life: ALL content + numbers live here.
   Every kg value = factor x quantity (see `calc`). Every factor points to a `sources` key.
   status: "sourced" = value read from the cited page; "modeled" = our calculation from sourced inputs
           + a stated assumption; "verify" = value came from a secondary page, check the primary before presenting. */

window.CARBON_DATA = {

  /* ---------- Sources (URLs exactly as retrieved during research) ---------- */
  sources: {
    epaGasoline: { label: "EPA, GHG Equivalencies Calculator: Calculations and References (8,887 g CO2 per gallon of gasoline)",
      url: "https://www.epa.gov/energy/ghg-equivalencies-calculator-calculations-and-references" },
    epaVehicle: { label: "EPA, Greenhouse Gas Emissions from a Typical Passenger Vehicle (about 400 g CO2 per mile, 22.2 mpg, about 11,500 miles/year, 4.6 metric tons CO2/year)",
      url: "https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle" },
    egrid: { label: "EPA, eGRID 2023 Summary Data (U.S. total output emission rate 771.523 lb CO2/MWh = 0.350 kg CO2/kWh)",
      url: "https://epa.gov/egrid/summary-data" },
    eia: { label: "U.S. EIA, Electricity in the United States (fossil fuels about 58% of U.S. generation in 2025)",
      url: "https://www.eia.gov/Energyexplained/Electricity/Electricity-in-the-Us.Php" },
    fta: { label: "U.S. FTA (2010), Public Transportation's Role in Responding to Climate Change (bus emits 33% less GHG per passenger mile than a single-occupancy vehicle)",
      url: "https://www.transit.dot.gov/sites/fta.dot.gov/files/docs/PublicTransportationsRoleInRespondingToClimateChange2010.pdf?draft=live" },
    owidFood: { label: "Our World in Data (Ritchie), Focus on what you eat, not whether your food is local: beef about 60, poultry 6, pork 7, peas 1 kg CO2e per kg (Poore & Nemecek 2018), food is about one quarter of global emissions, transport under 1% of beef's footprint",
      url: "https://ourworldindata.org/food-choice-vs-eating-local" },
    poore: { label: "Poore & Nemecek (2018), Science 360(6392):987-992, via Our World in Data: GHG emissions per kilogram of food product",
      url: "https://ourworldindata.org/grapher/ghg-per-kg-poore", primary: "https://science.sciencemag.org/content/360/6392/987" },
    showerFlow: { label: "Home Water Works: average U.S. shower 7.8 min at 2.1 gallons/min",
      url: "https://home-water-works.org/indoor-use/showers" },
    ghgHub: { label: "EPA GHG Emission Factors Hub 2025 (Jan 2025): Table 1 natural gas 53.06 kg CO2/mmBtu, Table 10 bus 0.066 kg CO2 per passenger-mile (bus passenger-miles from FHWA Highway Statistics)",
      url: "https://www.epa.gov/system/files/documents/2025-01/ghg-emission-factors-hub-2025.pdf" },
    doeWatts: { label: "Virginia Tech Extension, Estimating Appliance and Home Electronic Energy Use (based on U.S. DOE): laptop 50 W, PC 120 W, monitor 150 W, portable heater 750-1500 W",
      url: "https://www.pubs.ext.vt.edu/2901/2901-9014/2901-9014.html" },
    firstEnergy: { label: "FirstEnergy, Understanding Electricity Use: LED 60-in TV 88 W, PS5 180 W",
      url: "https://firstenergycorp.com/content/dam/customer/get-help/files/savingenergy/Understanding-Electricity-Use-Cost-MD.pdf" },
    gcb: { label: "Friedlingstein et al. (2026), Global Carbon Budget 2025, Earth Syst. Sci. Data 18, 3211-3288, doi:10.5194/essd-18-3211-2026 (the journal page lists a corrigendum, read it before presenting)",
      url: "https://essd.copernicus.org/articles/18/3211/2026/" },
    ipcc: { label: "IPCC AR6 WGI, Chapter 5: Global Carbon and other Biogeochemical Cycles and Feedbacks",
      url: "https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-5/" },
    noaaArctic: { label: "NOAA Arctic Report Card 2024: Arctic Terrestrial Carbon Cycling, doi:10.25923/0gpp-mn10",
      url: "https://repository.library.noaa.gov/view/noaa/66867/noaa_66867_DS1.pdf" },
    noaaPermafrost: { label: "NOAA Arctic Report Card: Permafrost and the Global Carbon Cycle (permafrost region holds almost twice the carbon now in the atmosphere)",
      url: "https://arctic.noaa.gov/?p=629" },
    owidUS: { label: "Our World in Data, United States CO2 country profile: 14.5 tonnes per person in 2025 (territorial emissions: produced within U.S. borders, not adjusted for traded goods)",
      url: "https://ourworldindata.org/co2/country/united-states" }
  },

  /* ---------- Factors ---------- */
  factors: {
    kgCO2PerGallonGasoline: { value: 8.887, src: "epaGasoline", status: "sourced" },
    kgCO2PerMileCar: { value: 0.400, src: "epaVehicle", status: "sourced", note: "400 g/mi at 22.2 mpg is consistent with 8.887 kg per gallon" },
    busKgPerPassengerMile: { value: 0.066, src: "ghgHub", status: "sourced", note: "Default. EPA Hub Table 10, national average across buses. Sensitivity check. FTA 2010 says transit bus is 33% below a single-occupancy car per passenger-mile (about 0.27 kg/mi, 2.1 kg for 8 mi). Real value depends on how full the bus is. Show the range on the results screen." },
    busKgPerPassengerMileHighEstimate: { value: 0.27, src: "fta", status: "modeled", note: "0.400 x (1 - 0.33)" },
    kgCO2PerKWh:            { value: 0.350, src: "egrid",       status: "sourced" },
    showerGallonsPerMin:    { value: 2.1,   src: "showerFlow",  status: "sourced" },
    gasKgPerMMBtu: { value: 53.06, src: "ghgHub", status: "sourced" },
    portionKgFood:          { value: 0.113, src: null,          status: "assumption", note: "quarter-pound (4 oz) serving, our assumption" },
    foodKgPerKg: {
      beef: { value: 60, src: "owidFood", status: "sourced", note: "stated in article text" },
      chicken: { value: 6, src: "owidFood", status: "sourced", note: "poultry, read from the article's chart. Glance at the chart to confirm" },
      plant: { value: 1, src: "owidFood", status: "sourced", note: "Peas, stated in article text and used as the plant option. Per kg of food by weight, not per gram of protein" }
    },
    shower: { deltaF: 65, btuPerGalPerF: 8.34, heaterEfficiency: 0.8, status: "modeled", note: "Assumes a 65 F temperature rise and an 80% efficient gas water heater" },
    wattsHeater: 1500, wattsPC: 120, wattsMonitor: 150, wattsLaptop: 50, wattsTV: 88, wattsPS5: 180
  },

  /* ---------- Equivalencies ---------- */
  equivalencies: {
    miles: { perKg: 1 / 0.400, label: "miles driven in an average car", src: "epaVehicle" },
    gallons: { perKg: 1 / 8.887, label: "gallons of gasoline burned",     src: "epaGasoline" }
  },

  /* ---------- Benchmark (results screen) ---------- */
  benchmark: { tonnesPerPersonPerYear: 14.5, year: 2025, kgPerDay: 39.7, src: "owidUS",
    caveat: "Territorial CO2 across all sectors (industry, buildings, transport), not just personal choices, and not adjusted for imported goods. Our day covers only part of a person's emissions, so compare the scale, not exact shares." },

  /* ---------- Where the carbon goes (decade 2015-2024, share of total anthropogenic CO2 emissions) ---------- */
  fate: {
    atmosphere: { share: 0.50, note: "atmospheric growth 5.6 GtC/yr = 50% of emissions" },
    ocean:      { share: 0.29 },
    land:       { share: 0.21 },
    src: "gcb",
    sinksWeakening: "Climate change reduces the land and ocean sinks by about 25% and 7.1% (2015-2024 average)."
  },

  /* ---------- Scenes. mode: "choose" = user picks; "auto" = autoplays with the default pick ---------- */
  scenes: [
    { id: "shower", time: "7:00 AM", title: "Wake up", mode: "choose",
      narrative: "Alarm. Hot shower, or not?",
      destination: "Heating water burns natural gas (or uses grid electricity). The CO2 goes straight into the atmosphere.",
      choices: [
        { id: "long",  label: "10-minute hot shower", kg: 0.76, calc: "10 min x 2.1 gal/min x 8.34 x 65F / 0.8 / 1e6 x 53.06", status: "modeled" },
        { id: "short", label: "4-minute shower",      kg: 0.30, calc: "same, 4 min", status: "modeled" },
        { id: "cold",  label: "Cold shower",          kg: 0.00, calc: "no water heating", status: "modeled" }
      ], default: "long" },

    { id: "commute", time: "8:30 AM", title: "Getting to campus", mode: "choose",
      narrative: "Your class is 4 miles away, so 8 miles round trip.",
      destination: "A gallon of gasoline burns into about 8.9 kg of CO2. It leaves the tailpipe and mixes into the atmosphere.",
      choices: [
        { id: "drive",   label: "Drive alone",    kg: 3.20, calc: "8 mi x 0.400 kg/mi", status: "sourced" },
        { id: "carpool", label: "Carpool (you + 1)", kg: 1.60, calc: "8 mi x 0.400 / 2 riders", status: "sourced" },
        { id: "bus", label: "Take the bus", kg: 0.53, calc: "8 mi x 0.066 kg per passenger-mile (EPA Hub Table 10)", status: "sourced", note: "Depends on how full the bus is. The FTA 2010 estimate is about 2.1 kg. See factor busKgPerPassengerMile." },
        { id: "bike",    label: "Bike or walk",   kg: 0.00, calc: "no fuel", status: "sourced" }
      ], default: "drive" },

    { id: "lunch", time: "12:30 PM", title: "Lunch", mode: "choose",
      narrative: "What's on the plate? (a quarter-pound protein serving)",
      destination: "Most food emissions come from farming and land use, like fertilizer, cattle methane, and cleared forest that can no longer absorb carbon.",
      choices: [
        { id: "beef",    label: "Beef burger",       kg: 6.78, calc: "0.113 kg x 60 kg CO2e/kg", status: "sourced" },
        { id: "chicken", label: "Chicken sandwich", kg: 0.68, calc: "0.113 kg x 6", status: "sourced" },
        { id: "plant", label: "Pea and bean bowl", kg: 0.11, calc: "0.113 kg x 1", status: "sourced" }
      ], default: "beef" },

    { id: "study", time: "2:00 PM", title: "Class and studying", mode: "auto",
      narrative: "Four hours of studying in your dorm.",
      destination: "Power plants burn coal and gas for much of U.S. electricity (about 58% fossil in 2025), releasing CO2.",
      choices: [
        { id: "heaterPC", label: "Space heater + gaming PC", kg: 2.48, calc: "(1500+120+150) W x 4 h = 7.08 kWh x 0.350", status: "modeled" },
        { id: "desktop",  label: "Desktop PC + monitor",     kg: 0.38, calc: "(120+150) W x 4 h = 1.08 kWh x 0.350", status: "modeled" },
        { id: "laptop",   label: "Laptop only",              kg: 0.07, calc: "50 W x 4 h = 0.2 kWh x 0.350", status: "modeled" }
      ], default: "desktop" },

    { id: "dinner", time: "6:30 PM", title: "Dinner", mode: "auto",
      narrative: "Same quarter-pound serving math.",
      destination: "Same farming-and-land-use story as lunch.",
      choices: [
        { id: "beef", label: "Beef", kg: 6.78, calc: "0.113 x 60", status: "sourced" },
        { id: "chicken", label: "Chicken", kg: 0.68, calc: "0.113 x 6", status: "sourced" },
        { id: "plant", label: "Plant-based", kg: 0.11, calc: "0.113 x 1", status: "sourced" }
      ], default: "chicken" },

    { id: "night", time: "10:30 PM", title: "Bedtime", mode: "auto",
      narrative: "Winding down.",
      destination: "Same grid, same fossil share. Small per night, but it repeats every night.",
      choices: [
        { id: "tvgame",  label: "3 hrs TV + console",  kg: 0.28, calc: "(88+180) W x 3 h = 0.804 kWh x 0.350", status: "modeled" },
        { id: "laptop1", label: "1 hr on a laptop",    kg: 0.02, calc: "50 W x 1 h = 0.05 kWh x 0.350", status: "modeled" }
      ], default: "tvgame" }
  ],

  /* ---------- On-screen copy (UI text; keep humor light) ---------- */
  copy: {
    hero: {
      title: "A Day in Your Carbon Life",
      subtitle: "Every choice you make today adds carbon to the air. Let's follow where it goes.",
      button: "Start your day",
      quip: "Your alarm barely emits anything. Your shower is another story.",
      meet: "Meet Spencer. Today, you're him.", // NEW: approved in design, 2026-11-19
      team: "By Hans Chundekad, Tyler Wu, and Natalie Ferrer" // NEW: provided by the team, 2026-11-29
    },
    autoplayLine: "You stop choosing, but the day keeps adding up.",
    // NEW: wording from SPEC §3; values from factors.busKgPerPassengerMile (0.53 kg) and busKgPerPassengerMileHighEstimate (about 2.1 kg)
    busRange: "0.5 to 2.1 kg depending on how full the bus is",
    // NEW: UI labels (interface text, not content; approved in design §8)
    ui: {
      next: "Next", back: "Back", skip: "Skip", close: "Close",
      calcToggle: "How we calculated this", estimate: "Estimate",
      estimateNote: "Modeled from typical values. See the calculation.",
      kgUnit: "kg CO₂", counterLabel: "Your day so far",
      fateTitle: "Where it went", fateIntro: "Your carbon doesn't vanish. Here is where it ends up.",
      feedbacksTitle: "Feedback loops", swapTitle: "Swap it", swapIntro: "Change any choice and watch the day update.",
      resultsTitle: "Your day, added up", takeawaysTitle: "Takeaways",
      breakdownTitle: "Where your day's carbon came from",
      leverTitle: "Your biggest lever", benchmarkTitle: "For scale",
      sources: "Sources and methods", about: "About this project",
      sourcesIntro: "Every number on this site traces to one of these sources. Modeled values show their calculation.",
      reservoirs: { atmosphere: "Atmosphere", land: "Land", ocean: "Ocean", fossil: "Fossil fuels" },
      fateLabels: { atmosphere: "stays in the air", ocean: "into the ocean", land: "into plants and soil" },
      creditsPlaceholder: "Team credits coming soon",
      restart: "Start the day over",
      termNames: { flux: "Flux", sink: "Sink", source: "Source", feedbackLoop: "Feedback loop", fossilFuels: "Fossil fuels", co2e: "CO2e" },
      bathLabels: { faucet: "Emissions", drain: "Sinks", level: "CO₂ in the air" },
      loopCenter: "Warming",
      estimateTitle: "This value is an estimate",
      sourceLabel: "Source",
      choicesLabel: "Your choices",
      swapLower: "{pct}% lower than your first day",
      swapNow: "Your day now",
      aboutHeads: { concept: "Class concept", audience: "Audience", goals: "Goals", techniques: "Science-communication techniques", credits: "Team" },
      calcHead: "Every choice, calculated",
      sourcesHead: "Sources",
      caveatsHead: "What this leaves out"
    },
    quips: {
      shower:  "Long hot showers are great for your mood, less great for the atmosphere.",
      commute: "Parking was impossible anyway.",
      lunch:   "Cows don't drive, but their burps still count.",
      study:   "Your heater works harder than you do during finals.",
      dinner:  "Same math as lunch. The planet keeps a running tab.",
      night:   "Your console naps. The power plant doesn't."
    },
    conceptTags: {
      shower: "Source", commute: "Fossil flux", lunch: "Land use and lost sinks",
      study: "Source (power plants)", dinner: "Land use and lost sinks", night: "Source (power plants)",
      fate: "Sinks", analogy: "Flux vs. sink", feedbacks: "Feedback loop"
    },
    results: {
      headline: "Your day added up to {kg} kg of CO2, like driving {miles} miles.",
      lever: "Your biggest source was {scene} at {kg} kg. Switching to {option} saves {saved} kg, {pct}% of your day.",
      benchmarkLine: "For scale, the average American emits about {benchmarkKg} kg of CO2 per day.",
      takeaways: [
        "In this day, how you get around and what protein you eat were the two biggest levers.",
        "Hot water and electricity choices were small by comparison, but they repeat every day.",
        "Nature absorbs only about half of what we emit. Cutting the faucet is what slows the rise."
      ],
      closing: "Small choices, traced all the way through the carbon cycle."
    }
  },

  /* ---------- Analogy: the carbon bathtub (numbers from Global Carbon Budget 2025) ---------- */
  analogy: {
    title: "The carbon bathtub",
    src: "gcb",
    steps: [
      "The faucet is everything we emit, including your {kg} kg today.",
      "The drain is nature's sinks. The ocean (29%) and land (21%) together take about half.",
      "The other half stays in the tub. The water level is the CO2 in the atmosphere, and it keeps rising.",
      "Warming is clogging the drain. Climate change has already cut the land sink by about 25% and the ocean sink by about 7%.",
      "To slow the rise, turn down the faucet. That is exactly what your swaps do."
    ]
  },

  /* ---------- About panel (shown in footer; helps graders see the techniques) ---------- */
  about: {
    concept: "In the carbon cycle, human activities create carbon fluxes into the atmosphere faster than natural sinks (ocean and land) can absorb them, and warming weakens those sinks through feedback loops.",
    audience: "College students, who make their own daily choices about food, transport, and energy.",
    goals: [
      "Identify the biggest sources of carbon in a typical day.",
      "Explain how those emissions move through the carbon cycle.",
      "Name one or two realistic changes that make the most difference."
    ],
    techniques: [
      { name: "Storytelling", how: "A day in the life of a student, from 7 AM to bedtime." },
      { name: "Analogy", how: "The carbon bathtub, plus everyday comparisons like miles driven." },
      { name: "Clear visuals", how: "A live carbon cycle diagram that reacts to every choice." },
      { name: "Simplified but accurate", how: "Plain-language definitions, shown calculations, and cited sources." },
      { name: "Engagement", how: "You make the choices, see instant results, and try swaps." }
    ],
    credits: "Hans Chundekad, Tyler Wu, Natalie Ferrer" // NEW: provided by the team, 2026-11-29 (roles not given)
  },

  /* ---------- Demo mode script (?demo=1). Each step = one Right-arrow press in manual mode ---------- */
  demoScript: [
    { step: "hero" },
    { step: "pick", scene: "shower",  choice: "long" },
    { step: "pick", scene: "commute", choice: "drive" },
    { step: "pick", scene: "lunch",   choice: "beef" },
    { step: "autoplay" },
    { step: "results" },
    { step: "fate" },
    { step: "analogy" },
    { step: "feedbacks" },
    { step: "swap", swaps: [{ scene: "commute", choice: "bike" }, { scene: "lunch", choice: "plant" }] },
    { step: "closing" }
  ],

  /* ---------- Glossary (plain language) ---------- */
  glossary: {
    flux: "How much carbon moves from one place to another, and how fast. Think flow, not amount.",
    sink: "Anything that takes in more carbon than it gives off, like forests and the ocean.",
    source: "Anything that releases carbon, like a tailpipe or a power plant.",
    feedbackLoop: "When a change causes more of itself. Warming releases more carbon, which causes more warming.",
    fossilFuels: "Ancient plants and animals turned into coal, oil, and gas over millions of years.",
    co2e: "Carbon dioxide equivalent, a way to count methane and other gases in CO2 units."
  },

  /* ---------- Feedback-loop explainer steps ---------- */
  feedbacks: [
    { text: "Warmer oceans hold less CO2, and warming and altered circulation reduce the ocean sink.", src: "gcb" },
    { text: "Warming and drought cut tropical plant productivity and speed up decay, shrinking the land sink.", src: "gcb" },
    { text: "Thawing Arctic permafrost and tundra fires release stored carbon. Permafrost holds almost twice the carbon now in the atmosphere, and the tundra has shifted to a net CO2 source when fires are counted.", src: "noaaArctic" }
  ],

  /* ---------- Key claim for the "fast flux" moment ---------- */
  fastFlux: { text: "The increase in atmospheric CO2 from 1900 to 2019 was at least 10 times faster than at any time in the last 800,000 years (high confidence).", src: "ipcc" }
};
