# Monolith Tools & Monolith Constructions

Monorepo containing both web applications for **Monolith Constructions** (Montreal, QC):

- **`monolith-app/`** — Public bilingual (FR/EN) marketing & lead-generation website (Vue 3 + Vite + Firebase Firestore/Storage/Hosting). Deployed to Firebase Hosting.
- **`bathroom-estimator/` (MONOLITH TOOLS)** — Internal contractor desktop & 3D engineering suite (React 19 + Vite + Three.js + Electron): Bathroom 3D Estimator & Floorplan, Stairs Stringer 3D (NBC/RBQ 9.8), Concrete Slab & Rebar 3D, and Roof Pitch & Rafter 3D. Kept internal (not deployed to public Firebase Hosting).

## Local Development

```bash
# Public Marketing Site (http://localhost:5173)
cd monolith-app && npm install && npm run dev

# Internal Monolith Tools 3D Suite (http://localhost:5174)
cd bathroom-estimator && npm install && npm run dev -- --port 5174
```

## Deploying Client Site Only (Firebase Hosting)

```bash
cd monolith-app
npm run build
firebase deploy --only hosting
```
