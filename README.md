# Monolith Tools & Monolith Constructions

> Full-stack web platform and procedural 3D engineering toolkit built for **Monolith Constructions**, a Montreal-based rough framing and Insulated Concrete Forms (ICF) contractor.

- **Live Client Website:** https://monolith-constructions.web.app
- **Archived v1 Release:** https://monolith-4fa4b.web.app
- **Repository:** https://github.com/2mur/monolith-tools

---

## Project Overview

This monorepo cleanly separates the public client-facing marketing & estimating website from the internal contractor desktop 3D engineering suite, unified under a shared multi-axis brutalist architectural design system:

| Application | Directory | Stack | Deployment |
| :--- | :--- | :--- | :--- |
| **Monolith Constructions** *(Client Web App)* | `monolith-app/` | Vue 3, Vite, Firebase (Firestore, Storage, Hosting), Formspree | Firebase Hosting (`monolith-constructions.web.app`) |
| **Monolith Tools** *(Internal 3D Suite)* | `bathroom-estimator/` | React 19, Vite, Three.js (`OrbitControls`), Electron | Internal Desktop / Local Web Workbench |

---

## Key Engineering Highlights

### 1. Monolith Constructions — Public Client & Lead-Gen Platform (`monolith-app/`)
- **Bilingual Quebec Market Support (FR / EN):** Complete `i18n` architecture (`src/i18n/`) with browser-locale detection, French-first default for Quebec compliance, and bilingual Firestore project metadata fallback.
- **Simplified Montreal Triangular-Grid SVG Portfolio Map:** Replaced third-party map tiles with a custom vector Island of Montreal + Laval + South Shore SVG overlaid with an equilateral triangular lattice. Live Firestore project coordinates (`lat`/`lng`) are affinely projected and snapped onto distinct unoccupied triangular grid vertices with collision avoidance, radiating 6-triangle vertex highlights, 5 switchable vector pin icons, 4 switchable map/showcase layouts, and a cinematic filmstrip lightbox.
- **Real Engineering-Calibrated Ballpark Estimator + PDF Plan Takeoff Pipeline:**
  - Calibrated directly to real residential ICF & framing build quantities (ICF foam @ `$6.50/wall sqft`, concrete @ `$250/m³`, 16" O.C. floor joists @ `$4/lin ft`, `4×8` plywood sheathing @ `$27/sheet`, joist hangers, roof/envelope, site excavation, and labour).
  - Generates live quantity takeoffs (footprint, perimeter, ICF wall area, concrete `m³`, joist count, plywood sheets) and itemized CAD ballpark ranges across 3 build scope packages (`Structural Shell`, `Full Shell + Site & Exterior`, `Full Turnkey Reference`), with one-click attachment to the inquiry form.
  - **Architectural Plan Upload (PDF / PNG / JPG):** Drag-and-drop blueprint upload wired to Firebase Storage (`plan-uploads/`), Firestore (`plan_requests`), and Formspree AJAX notifications so uploaded blueprints can be ingested downstream into internal takeoff tools.
- **12 Bespoke Low-Poly Construction Tool Illustrations:** Hand-crafted multi-facet vector SVG illustrations (6 New Build + 6 Structural Renovation phases) dynamically shaded via CSS custom properties to adapt seamlessly across all themes.
- **Architectural Content Modules:** Studio philosophy & key metrics, 4-card core capabilities showcase, live Firestore featured Montreal builds, interactive 6-phase New House / Old House construction timeline, and an expandable FAQ accordion.

### 2. Monolith Tools — Internal Procedural Three.js 3D Suite (`bathroom-estimator/`)
- **Reusable Three.js WebGL Engine (`src/three/ThreeViewport.jsx`):** Damped `OrbitControls`, auto-fitting camera framing, shadow maps, live `ResizeObserver`, `WIREFRAME` / `AUTO-SPIN` / `RESET CAM` HUD controls, deterministic geometry disposal, and real-time lighting/material synchronization with the active UI theme.
- **4 Procedural 3D Structural & Estimating Generators (`src/three/generators/`):**
  1. **Bathroom 3D Estimator & 2D Floorplan (`bathroomModel.js`):** Interactive snap-to-grid SVG floorplan editor (toilet, shower, vanity) coupled with live 3D room generation (cutaway walls, tiled floor, glass shower enclosure w/ rain head & drain, vanity w/ mirror & basin, toilet) and fixture-linked cost calculation.
  2. **Stairs Stringer 3D Generator (`stairsModel.js`):** NBC / RBQ Section 9.8 compliance engine with `1/16"` fractional-inch precision, throat depth & run validation, extruded 2×12 sawtooth notched stringers (`THREE.ExtrudeGeometry`), treads w/ nosing, risers, landings, and a toggleable `2×12 STOCK` cutout overlay.
  3. **Concrete Slab & Rebar 3D Estimator (`concreteModel.js`):** Ready-mix `m³`, `yd³`, and 60 lb / 80 lb bag calculations rendered with a gravel sub-base, perimeter lumber formwork & stakes, and an `X-RAY REBAR` translucent pour mode exposing the internal `#4` rebar grid cage.
  4. **Roof Pitch & Common Rafter 3D Framer (`roofModel.js`):** Pitch / Rise / Run solver with plumb & seat cut angles generating bearing walls, double top plates, ceiling joists, ridge board, opposing common rafters with eave overhang tails, purlins, fascia, and toggleable roof decking.

### 3. Multi-Axis Design Lab & Theme Architecture
Both applications share a modular CSS custom-property design workbench (`design-lab-axes.css`) organized into a 4-column matrix (`X-CORE // BRUTALIST` | `URBAN // STREET` | `HOMEY // FAMILY` | `ARCH // REFS`) supporting live experimentation across:
- **12 Visual Themes** (synced to both DOM CSS tokens and Three.js WebGL lighting/materials): *Y3K Chrome, MRI Core, UV Blacklight, Dark Brutal, Cyber Core, Street Asphalt, Iron Foundry, Timber Hearth, Montreal Limestone, Swiss White, Warm Monograph, Sky Concrete* (plus 1-click full-site reference presets).
- **12 Layout Compositions** (`monolith-app`): *Slab, Swiss Editorial, Modular Bento, Left Sidebar Rail, Technical Dossier, Street Poster, Factory Ledger, Craftsman, Neighborhood Family, Swiss Grid, Monograph, Modernist*.
- **12 Procedural Concrete & Architectural Backgrounds:** *Concrete Formwork, Pixelated Bayer Dither Concrete, Exposed Aggregate Terrazzo, Fluted Concrete, CMU Block, Steel Tread Plate, Street Curb, Lime Plaster, Cedar Slat, Vertical Studio Columns, Ivory Paper, Sky Facets*.
- **12 Typography Pairings & 12 Box Architectures:** Flat glass, 4px heavy monoliths, HUD corner brackets, 45° `clip-path` chamfers, street tag bars, bolted steel plates, cozy rounded cards, gallery pill systems, and cloud elevations.
- **10 Custom Architectural SVG `M` Lettermarks:** Theme-reactive vector brand marks (*Ribbon, Negative Cutout, Kinetic Slash, Twin Arch, Wireframe, Crown, Stencil, I-Beam, Y3K Chrome, Offset Echo*).

---

## Repository Structure

```text
monolith-project/
├── monolith-app/                     # Public client website (Vue 3 + Vite + Firebase)
│   ├── firebase.json                 # Bound to `monolith-constructions` Hosting site
│   ├── firestore.rules               # Public portfolio read + client plan_requests create
│   ├── storage.rules                 # Public projects/** read + 25MB PDF/image plan uploads
│   └── src/
│       ├── assets/                   # Brutalist concrete theme CSS + Design Lab axes
│       ├── components/               # Header, Home, Manifesto, Services, Featured, Timeline,
│       │                             # PolygonToolArt, Estimator, Triangular Montreal Map,
│       │                             # MonolithLogo (10 SVGs), StyleLab, Footer
│       ├── config/siteConfig.js      # Centralized brand credentials, defaults & Lachine rates
│       ├── i18n/                     # Bilingual FR/EN UI & architectural copy
│       └── services/firebase.js      # Firestore, Storage plan upload & Formspree integration
│
└── bathroom-estimator/               # Internal Monolith Tools 3D suite (React + Three.js + Electron)
    ├── electron.js                   # Desktop shell wrapper
    ├── legacy-monolith-tools/        # Archived original Vue calculator references
    └── src/
        ├── components/               # MonolithLogo (10 SVGs), StyleLab
        ├── three/                    # ThreeViewport + themePalettes + 4 procedural 3D generators
        └── tools/                    # BathroomTool, StairsTool, ConcreteTool, RoofTool
```

---

## Local Development & Deployment

### Prerequisites
- Node.js `>= 20.19`
- Firebase CLI (`npm i -g firebase-tools`) for deploying `monolith-app`

### Run Locally
```bash
# 1. Public Marketing & Estimator Site (http://localhost:5173)
cd monolith-app
npm install
npm run dev

# 2. Internal Monolith Tools 3D Suite (http://localhost:5174)
cd bathroom-estimator
npm install
npm run dev -- --port 5174

# Optional: Launch Monolith Tools as an Electron desktop app
cd bathroom-estimator
npm start
```

### Deploy Client Site Only (Firebase Hosting)
`monolith-app/firebase.json` targets the `monolith-constructions` site so `monolith-4fa4b.web.app` remains untouched as the archived v1 release, and `bathroom-estimator/` is never deployed publicly:

```bash
cd monolith-app
npm run build
firebase deploy --only hosting
```

---

## Tech Stack Summary
- **Frontend:** Vue 3 (Composition API), React 19, Vite 8, Custom CSS Design Tokens
- **3D & Graphics:** Three.js (`WebGLRenderer`, `OrbitControls`, `ExtrudeGeometry`, `EdgesGeometry`), Procedural Vector SVG
- **Backend & Hosting:** Firebase Hosting (Multi-site), Cloud Firestore, Firebase Storage, Formspree API
- **Desktop Packaging:** Electron
