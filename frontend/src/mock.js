/*
  Mock data and lightweight simulation engines for EcoSim Prototype
  - Urban Growth and Renewable Transition scenarios
  - Purely frontend, deterministic with slight jitter for realism
  - Includes mocked AI suggestions
*/

// Small curated images (tasteful, non-crowded) for inline use
export const IMAGES = {
  city1:
    "https://images.unsplash.com/photo-1556983852-43bf21186b2a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwxfHxzdXN0YWluYWJsZSUyMGNpdHl8ZW58MHx8fHwxNzU2ODIxMDI0fDA&ixlib=rb-4.1.0&q=85",
  city2:
    "https://images.unsplash.com/photo-1686217472533-c9383ccf11ec?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwzfHxzdXN0YWluYWJsZSUyMGNpdHl8ZW58MHx8fHwxNzU2ODIxMDI0fDA&ixlib=rb-4.1.0&q=85",
  solar:
    "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwxfHxyZW5ld2FibGUlMjBlbmVyZ3l8ZW58MHx8fHwxNzU2ODIxMDI5fDA&ixlib=rb-4.1.0&q=85",
  wind:
    "https://images.unsplash.com/photo-1548337138-e87d889cc369?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwyfHxyZW5ld2FibGUlMjBlbmVyZ3l8ZW58MHx8fHwxNzU2ODIxMDI5fDA&ixlib=rb-4.1.0&q=85",
  abstract:
    "https://images.unsplash.com/photo-1585938734416-a093903b9471?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHwxfHxlY28lMjBhYnN0cmFjdHxlbnwwfHx8fDE3NTY4MjEwMzV8MA&ixlib=rb-4.1.0&q=85",
};

// ---------- Utilities ----------
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const jitter = (n, pct = 0.03) => n * (1 + (Math.random() * 2 - 1) * pct);

export const storage = {
  load(key, fallback) {
    try {
      const s = localStorage.getItem(key);
      return s ? JSON.parse(s) : fallback;
    } catch {
      return fallback;
    }
  },
  save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};

// ---------- Presets ----------
export const presets = {
  urban: [
    {
      id: "compact-green",
      name: "Compact + Green",
      params: {
        density: 70, // index 0-100
        greenSpace: 35, // %
        transit: 75, // investment index
        zoningFlex: 60, // policy flexibility
        years: 20,
      },
    },
    {
      id: "balanced",
      name: "Balanced Growth",
      params: { density: 50, greenSpace: 25, transit: 55, zoningFlex: 50, years: 20 },
    },
  ],
  renewable: [
    {
      id: "solar-led",
      name: "Solar-led Mix",
      params: {
        solarMW: 400,
        windMW: 250,
        storageMWh: 300,
        adoption: 65, // % of buildings with rooftop PV by end
        efficiency: 20, // % demand reduction
        years: 15,
      },
    },
    {
      id: "wind-balanced",
      name: "Wind + Storage",
      params: { solarMW: 250, windMW: 500, storageMWh: 450, adoption: 45, efficiency: 15, years: 15 },
    },
  ],
};

// ---------- Urban Simulation ----------
export function simulateUrban(params) {
  const { density, greenSpace, transit, zoningFlex, years } = params;
  const n = clamp(years, 5, 30);
  const arr = Array.from({ length: n }, (_, i) => i);

  // Baselines
  const baseUnits = 10000; // current housing units added per year
  const baseCommute = 38; // minutes
  const baseCO2 = 4.5; // tCO2e per capita
  const baseCanopy = 22; // % tree canopy

  // Effects
  const unitsGrowth = baseUnits * (0.6 + density / 200 + zoningFlex / 400);
  const commuteDelta = -0.15 * (transit / 100) + 0.05 * (density / 100);
  const co2Delta = -0.25 * (transit / 100) - 0.2 * (greenSpace / 100) + 0.08 * (density / 100);
  const canopyGrowth = 0.2 * (greenSpace / 10);

  const timeSeries = arr.map((t) => {
    const year = t + 1;
    const addedUnits = jitter(unitsGrowth * Math.exp(0.01 * t));
    const commute = clamp(jitter(baseCommute * (1 + commuteDelta) * (1 - 0.01 * Math.min(t, 20))), 18, 55);
    const co2 = clamp(jitter(baseCO2 * (1 + co2Delta) * Math.exp(-0.015 * t)), 1.5, 7);
    const canopy = clamp(jitter(baseCanopy + canopyGrowth * Math.log(1 + t)), 15, 45);
    return { year, addedUnits: round(addedUnits), commute: round(commute, 1), co2: round(co2, 2), canopy: round(canopy, 1) };
  });

  const totalUnits = round(timeSeries.reduce((s, x) => s + x.addedUnits, 0));
  const last = timeSeries[timeSeries.length - 1];

  return {
    series: timeSeries,
    kpi: {
      totalHousingUnits: totalUnits,
      commuteMins: last.commute,
      perCapitaCO2: last.co2,
      treeCanopyPct: last.canopy,
      livability: round(
        60 + (greenSpace * 0.25 + transit * 0.2 + zoningFlex * 0.1 - density * 0.08) + (45 - last.commute) * 0.8,
        1
      ),
    },
  };
}

// ---------- Renewable Simulation ----------
export function simulateRenewable(params) {
  const { solarMW, windMW, storageMWh, adoption, efficiency, years } = params;
  const n = clamp(years, 5, 30);
  const arr = Array.from({ length: n }, (_, i) => i);

  // Baselines
  const demandGWh = 18000; // annual demand in GWh
  const baseCO2 = 12; // MtCO2e baseline grid

  // Capacity factors and yields (very simplified)
  const solarCF = 0.19;
  const windCF = 0.35;

  const annualSolar = (solarMW * solarCF * 24 * 365) / 1000; // GWh
  const annualWind = (windMW * windCF * 24 * 365) / 1000; // GWh
  const savingsFromAdoption = (adoption / 100) * 0.6 * annualSolar; // Rooftop helps local
  const demandAfterEff = demandGWh * (1 - efficiency / 100);

  const series = arr.map((t) => {
    const ramp = Math.min(1, 0.15 + t / (n * 0.9));
    const solar = jitter(annualSolar * ramp);
    const wind = jitter(annualWind * (0.8 + 0.2 * ramp));
    const storageShift = jitter(Math.min(storageMWh / 10, 800) * ramp); // GWh arbitrage feel
    const totalRE = solar + wind + storageShift + savingsFromAdoption * ramp;
    const shortfall = Math.max(0, demandAfterEff - totalRE);
    const co2 = clamp((shortfall / demandGWh) * baseCO2, 1.2, baseCO2);

    return {
      year: t + 1,
      solar: round(solar),
      wind: round(wind),
      storageShift: round(storageShift),
      totalRE: round(totalRE),
      demand: round(demandAfterEff),
      co2: round(co2, 2),
      reliability: round(85 + Math.min(10, (storageMWh / 1000) * 8) - (shortfall > 0 ? 3 : 0), 1),
    };
  });

  const last = series[series.length - 1];
  return {
    series,
    kpi: {
      reShare: round((last.totalRE / last.demand) * 100, 1),
      gridReliability: last.reliability,
      gridCO2: last.co2,
      annualREGen: round(last.totalRE),
    },
  };
}

// ---------- Mocked AI suggestions ----------
export function aiSuggest(kind, params) {
  const base = Date.now() % 1000; // seed-ish
  if (kind === "urban") {
    const { density, greenSpace, transit } = params;
    const ideas = [
      `Pilot transit-oriented hubs near existing lines to lift ridership by ${10 + ((base + density) % 12)}%`,
      `Convert underused parking lots into pocket parks to add ~${5 + ((base + greenSpace) % 8)} hectares of green`,
      `Bundle zoning reforms with affordable quotas; target ${15 + ((base + transit) % 10)}% below-market units`,
    ];
    return ideas;
  }
  const { solarMW, windMW, storageMWh } = params;
  return [
    `Sequence storage build to ${Math.max(200, Math.round(storageMWh * 0.6))} MWh before next wind tranche`,
    `Add agrivoltaics on brownfields; allocate ${Math.round(solarMW * 0.12)} MW`,
    `Community wind co-ops: reserve ${Math.round(Math.min(80, windMW * 0.1))} MW for local ownership`,
  ];
}

export const defaults = {
  urban: presets.urban[0].params,
  renewable: presets.renewable[0].params,
};