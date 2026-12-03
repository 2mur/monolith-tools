// Centralized configuration for Monolith Constructions
// Update company contact info, pricing rates, or lock in your winning theme here.

export const siteConfig = {
  brandName: 'MONOLITH CONSTRUCTIONS',
  year: 2026,

  // Replace placeholders with live company credentials before final launch
  contact: {
    phone: '(514) yyy-yyyy',
    email: 'operations@monolith.com',
    rbqLicense: 'xxxx-xxxx-xx',
    serviceArea: {
      fr: 'Grand Montréal & Rive-Nord / Rive-Sud',
      en: 'Greater Montreal & North / South Shore',
    },
  },

  // Formspree lead endpoint
  formspreeEndpoint: 'https://formspree.io/f/xaqvbnyg',

  // Style & Design Lab Explorer:
  // Set `enableStyleLab: false` and pick your winning defaults to lock in the final brand identity.
  enableStyleLab: true,
  defaultTheme: 'y3k',
  defaultLayout: 'monolith',
  defaultBg: 'formwork',
  defaultFont: 'grotesk',
  defaultBox: 'slab',
  defaultMapPin: 'cross', // 'cross' | 'diamond' | 'triangle' | 'reticle' | 'hex'
  defaultMapLayout: 'split', // 'split' | 'stage' | 'rail' | 'top'
  defaultLogo: 'ribbon-m', // 'ribbon-m' | 'neg-slab' | 'slash-m' | 'arch-m' | 'wire-m' | 'chevron-m' | 'stencil-m' | 'beam-m' | 'chrome-m' | 'echo-m'

  // =========================================================================
  // REAL ESTIMATING MODEL CALIBRATED TO `275 lachine - Sheet1.csv`
  // Benchmark reference: 35ft x 40ft footprint (1,400 sqft, 150 ft perimeter),
  // 4 floors (40ft height, 5,600 total sqft, 6,000 wall sqft):
  //   - ICF Foam: $6.50 / wall sqft ($39,000)
  //   - Concrete: $250 / m³ (walls = wallSqft * 0.5 / 35.31 = 84.96 m³ -> $21,240;
  //                          footings = perimeter * 3 / 35.31 = 12.74 m³)
  //   - Rebar: $1.333 / wall sqft ($8,000)
  //   - Floor Joists: 16" O.C., $4 / lin ft -> $3.00 / total floor sqft ($16,800)
  //   - Plywood Subfloor: 1 sheet per 32 sqft @ $27 / sheet ($4,725)
  //   - Joist Brackets: $5 / bracket (~2 per joist per floor -> $0.214 / sqft, $1,200)
  //   - Windows: $4.11 / total sqft ($23,000)
  //   - Roof Insulation: $7.14 / roof sqft ($10,000)
  //   - Roofing Membrane: $5.71 / roof sqft ($8,000)
  //   - Drywall: $2.14 / total sqft ($12,000)
  //   - Basement Slab Concrete: $2.50 / footprint sqft ($3,500)
  //   - Concrete Pump: $1,500 / floor ($6,000)
  //   - Site Prep (Excavation + Water): $32.14/footprint sqft ($45k) + $20k water
  //   - Exterior Acrylic: $5.00 / wall sqft ($30,000)
  //   - Interior / MEP Turnkey Add-ons: $29.29 / total sqft ($164,000)
  //   - Structural & Build Labour: $26.79 / total sqft ($150,000 turnkey; ~45% for shell)
  // =========================================================================
  estimator: {
    floorHeightFt: 10,
    cuFtPerM3: 35.31,
    icfCoreThicknessFt: 0.5, // 6" concrete core
    footingHeightFt: 3,

    // Foundation & ICF unit rates (CAD)
    icfFoamPerWallSqft: 6.5,
    concretePerM3: 250,
    rebarPerWallSqft: 8000 / 6000, // $1.333/wall sqft
    basementSlabPerFootprintSqft: 3500 / 1400, // $2.50/sqft
    pumpPerPourLevel: 1500, // $6,000 for 4 levels

    // Floor & Framing unit rates (CAD)
    joistCostPerLinFt: 4, // yields $3.00/floor sqft at 16" O.C.
    plywoodSqftPerSheet: 32,
    plywoodCostPerSheet: 27,
    bracketCostEach: 5,

    // Envelope & Roof unit rates (CAD)
    windowsPerTotalSqft: 23000 / 5600,
    roofInsulationPerRoofSqft: 10000 / 1400,
    roofMembranePerRoofSqft: 8000 / 1400,
    acrylicPerWallSqft: 5.0,
    drywallPerTotalSqft: 12000 / 5600,

    // Site Prep (Excavation + Municipal Water Connection)
    excavationPerFootprintSqft: 45000 / 1400,
    waterConnectionFlat: 20000,

    // Full Turnkey MEP + Interior Finishes (Air Exch, AC, Kitchens, Baths, Floors, Plumb, Elec)
    mepPerTotalSqft: (16000 + 8000 + 30000 + 30000) / 5600, // $15.00/sqft
    finishesPerTotalSqft: (32000 + 20000 + 28000) / 5600, // $14.29/sqft

    // Labour benchmarks
    shellLabourPerTotalSqft: 13.5, // Structural ICF + framing crew labour
    turnkeyLabourPerTotalSqft: 150000 / 5600, // $26.79/sqft full build labour

    // Walkout basement wall multiplier
    walkoutBasementFactor: 1.18,

    // Ballpark display range (+/- 8%)
    rangeLowFactor: 0.92,
    rangeHighFactor: 1.08,
  },

  firebase: {
    apiKey: 'AIzaSyDBax3ufpVoSW9mbjgNx2S_zeGaQ8Uzrmk',
    authDomain: 'monolith-4fa4b.firebaseapp.com',
    projectId: 'monolith-4fa4b',
    storageBucket: 'monolith-4fa4b.firebasestorage.app',
    messagingSenderId: '787698662499',
    appId: '1:787698662499:web:eb9588e4559b2a7c94cc56',
    measurementId: 'G-BZKXCR0TSE',
  },
}
