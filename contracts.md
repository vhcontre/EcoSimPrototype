# API Contracts and Integration Plan

Scope: Backend for EcoSim Prototype (Urban Growth + Renewable Transition). Frontend currently uses mock.js. This file defines contracts to replace mocks with real endpoints seamlessly.

A) API Contracts (all routes prefixed with /api)

1) Health
- GET /api/ -> { message: "Hello World" }

2) Simulation
- POST /api/simulate/urban
  - body: { density: number; greenSpace: number; transit: number; zoningFlex: number; years: number }
  - 200: {
      series: Array<{ year: number; addedUnits: number; commute: number; co2: number; canopy: number }>,
      kpi: { totalHousingUnits: number; commuteMins: number; perCapitaCO2: number; treeCanopyPct: number; livability: number }
    }

- POST /api/simulate/renewable
  - body: { solarMW: number; windMW: number; storageMWh: number; adoption: number; efficiency: number; years: number }
  - 200: {
      series: Array<{ year: number; solar: number; wind: number; storageShift: number; totalRE: number; demand: number; co2: number; reliability: number }>,
      kpi: { reShare: number; gridReliability: number; gridCO2: number; annualREGen: number }
    }

3) AI Suggestions (Mocked on backend)
- POST /api/ai/suggestions
  - body (urban): { kind: "urban", params: { density: number; greenSpace: number; transit: number } }
  - body (renewable): { kind: "renewable", params: { solarMW: number; windMW: number; storageMWh: number } }
  - 200: { ideas: string[] }
  - NOTE: This is mocked logic; later can be swapped to real LLM via integrations.

4) Snapshots
- POST /api/snapshots
  - body: { scenario: "urban"|"renewable", params: object, result?: object, sessionId?: string, title?: string }
  - 201: { id: string, scenario, params, result, sessionId, title, createdAt }

- GET /api/snapshots?scenario=urban|renewable&sessionId=optional
  - 200: Array<{ id: string, scenario, params, result, sessionId, title, createdAt }>

- DELETE /api/snapshots/{id}
  - 200: { deleted: true }

B) What’s mocked in frontend (mock.js)
- Simulation engines: simulateUrban, simulateRenewable
- AI suggestions: aiSuggest(kind, params)
- Local-only snapshots: saved to localStorage
- Images: IMAGES constant

C) Backend Implementation Plan
- Add Pydantic models for params and responses (v2 style)
- Implement pure functions mirroring mock algorithms for determinism
- Mongo models: collection `snapshots` with fields { _id, scenario, params, result, sessionId, title, createdAt }
- CORS already enabled; DB_NAME default to "appdb" if not provided
- All routes under /api per ingress rules

D) Frontend ↔ Backend Integration Plan
- Step 1 (optional now): wire Simulator to call POST /simulate/* on slider change with debouncing (keep mock as fallback)
- Step 2: Replace local snapshots with POST/GET/DELETE /snapshots using a simple sessionId (random UUID stored in localStorage)
- Step 3: Replace aiSuggest with POST /ai/suggestions
- Env usage: frontend uses process.env.REACT_APP_BACKEND_URL; NEVER hardcode URLs; prefix /api
- Graceful fallback: if network fails, use mock.js

E) Testing Plan
- Backend first via deep_testing_backend_v2 covering: happy paths, validation errors, snapshot CRUD, deterministic results shape
- Frontend testing only on user request (user will test manually for now)