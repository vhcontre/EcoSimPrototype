from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Any, Dict
import uuid
from datetime import datetime
import math
import random
import tempfile
import zipfile
from starlette.responses import FileResponse
from starlette.background import BackgroundTask


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
# Use safe default DB name if not set
_db_name = os.environ.get('DB_NAME', 'appdb')
db = client[_db_name]

# Project root (/app)
PROJECT_ROOT = ROOT_DIR.parent

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ----------------------------------
# Health/Status existing models
# ----------------------------------
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.model_dump())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]


# ----------------------------------
# Simulation Models (mirror mock.js)
# ----------------------------------
class UrbanParams(BaseModel):
    density: int
    greenSpace: int
    transit: int
    zoningFlex: int
    years: int

class UrbanPoint(BaseModel):
    year: int
    addedUnits: float
    commute: float
    co2: float
    canopy: float

class UrbanKPI(BaseModel):
    totalHousingUnits: float
    commuteMins: float
    perCapitaCO2: float
    treeCanopyPct: float
    livability: float

class UrbanResult(BaseModel):
    series: List[UrbanPoint]
    kpi: UrbanKPI

class RenewableParams(BaseModel):
    solarMW: int
    windMW: int
    storageMWh: int
    adoption: int
    efficiency: int
    years: int

class RenewablePoint(BaseModel):
    year: int
    solar: float
    wind: float
    storageShift: float
    totalRE: float
    demand: float
    co2: float
    reliability: float

class RenewableKPI(BaseModel):
    reShare: float
    gridReliability: float
    gridCO2: float
    annualREGen: float

class RenewableResult(BaseModel):
    series: List[RenewablePoint]
    kpi: RenewableKPI


def _clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, v))

def _round(n: float, d: int = 1) -> float:
    return round(n, d)

def _jitter(n: float, pct: float = 0.03) -> float:
    return n * (1 + (random.random() * 2 - 1) * pct)

@api_router.post("/simulate/urban", response_model=UrbanResult)
async def simulate_urban(params: UrbanParams):
    n = _clamp(params.years, 5, 30)
    baseUnits = 10000
    baseCommute = 38
    baseCO2 = 4.5
    baseCanopy = 22

    unitsGrowth = baseUnits * (0.6 + params.density / 200 + params.zoningFlex / 400)
    commuteDelta = -0.15 * (params.transit / 100) + 0.05 * (params.density / 100)
    co2Delta = -0.25 * (params.transit / 100) - 0.2 * (params.greenSpace / 100) + 0.08 * (params.density / 100)
    canopyGrowth = 0.2 * (params.greenSpace / 10)

    series: List[UrbanPoint] = []
    for t in range(int(n)):
        year = t + 1
        addedUnits = _jitter(unitsGrowth * math.exp(0.01 * t))
        commute = _clamp(_jitter(baseCommute * (1 + commuteDelta) * (1 - 0.01 * min(t, 20))), 18, 55)
        co2 = _clamp(_jitter(baseCO2 * (1 + co2Delta) * math.exp(-0.015 * t)), 1.5, 7)
        canopy = _clamp(_jitter(baseCanopy + canopyGrowth * math.log(1 + t + 1e-6)), 15, 45)
        series.append(UrbanPoint(year=year, addedUnits=_round(addedUnits), commute=_round(commute, 1), co2=_round(co2, 2), canopy=_round(canopy, 1)))

    totalUnits = _round(sum(p.addedUnits for p in series))
    last = series[-1]
    livability = _round(60 + (params.greenSpace * 0.25 + params.transit * 0.2 + params.zoningFlex * 0.1 - params.density * 0.08) + (45 - last.commute) * 0.8, 1)

    return UrbanResult(
        series=series,
        kpi=UrbanKPI(
            totalHousingUnits=totalUnits,
            commuteMins=last.commute,
            perCapitaCO2=last.co2,
            treeCanopyPct=last.canopy,
            livability=livability,
        ),
    )

@api_router.post("/simulate/renewable", response_model=RenewableResult)
async def simulate_renewable(params: RenewableParams):
    n = _clamp(params.years, 5, 30)
    demandGWh = 18000
    baseCO2 = 12
    solarCF = 0.19
    windCF = 0.35

    annualSolar = (params.solarMW * solarCF * 24 * 365) / 1000
    annualWind = (params.windMW * windCF * 24 * 365) / 1000
    savingsFromAdoption = (params.adoption / 100) * 0.6 * annualSolar
    demandAfterEff = demandGWh * (1 - params.efficiency / 100)

    series: List[RenewablePoint] = []
    for t in range(int(n)):
        ramp = min(1, 0.15 + t / (n * 0.9))
        solar = _jitter(annualSolar * ramp)
        wind = _jitter(annualWind * (0.8 + 0.2 * ramp))
        storageShift = _jitter(min(params.storageMWh / 10, 800) * ramp)
        totalRE = solar + wind + storageShift + savingsFromAdoption * ramp
        shortfall = max(0, demandAfterEff - totalRE)
        co2 = _clamp((shortfall / demandGWh) * baseCO2, 1.2, baseCO2)
        reliability = _round(85 + min(10, (params.storageMWh / 1000) * 8) - (3 if shortfall > 0 else 0), 1)

        series.append(RenewablePoint(year=t + 1, solar=_round(solar), wind=_round(wind), storageShift=_round(storageShift), totalRE=_round(totalRE), demand=_round(demandAfterEff), co2=_round(co2, 2), reliability=reliability))

    last = series[-1]
    return RenewableResult(
        series=series,
        kpi=RenewableKPI(
            reShare=_round((last.totalRE / last.demand) * 100, 1),
            gridReliability=last.reliability,
            gridCO2=last.co2,
            annualREGen=_round(last.totalRE),
        ),
    )


# ----------------------------------
# AI Suggestions (Mocked)
# ----------------------------------
class AISuggestReqUrban(BaseModel):
    kind: Literal["urban"]
    params: Dict[str, Any]

class AISuggestReqRen(BaseModel):
    kind: Literal["renewable"]
    params: Dict[str, Any]

class AISuggestResp(BaseModel):
    ideas: List[str]

@api_router.post("/ai/suggestions", response_model=AISuggestResp)
async def ai_suggestions(payload: Dict[str, Any]):
    kind = payload.get("kind")
    params = payload.get("params", {})
    base = int(datetime.utcnow().timestamp() * 1000) % 1000
    if kind == "urban":
        density = int(params.get("density", 50))
        green = int(params.get("greenSpace", 25))
        transit = int(params.get("transit", 50))
        ideas = [
            f"Pilot transit-oriented hubs near existing lines to lift ridership by {10 + ((base + density) % 12)}%",
            f"Convert underused parking lots into pocket parks to add ~{5 + ((base + green) % 8)} hectares of green",
            f"Bundle zoning reforms with affordable quotas; target {15 + ((base + transit) % 10)}% below-market units",
        ]
        return AISuggestResp(ideas=ideas)
    elif kind == "renewable":
        solarMW = int(params.get("solarMW", 200))
        windMW = int(params.get("windMW", 200))
        storageMWh = int(params.get("storageMWh", 200))
        ideas = [
            f"Sequence storage build to {max(200, round(storageMWh * 0.6))} MWh before next wind tranche",
            f"Add agrivoltaics on brownfields; allocate {round(solarMW * 0.12)} MW",
            f"Community wind co-ops: reserve {round(min(80, windMW * 0.1))} MW for local ownership",
        ]
        return AISuggestResp(ideas=ideas)
    else:
        raise HTTPException(status_code=400, detail="Invalid kind. Use 'urban' or 'renewable'.")


# ----------------------------------
# Snapshots CRUD
# ----------------------------------
class SnapshotIn(BaseModel):
    scenario: Literal["urban", "renewable"]
    params: Dict[str, Any]
    result: Optional[Dict[str, Any]] = None
    sessionId: Optional[str] = None
    title: Optional[str] = None

class SnapshotOut(SnapshotIn):
    id: str
    createdAt: datetime

@api_router.post("/snapshots", response_model=SnapshotOut, status_code=201)
async def add_snapshot(payload: SnapshotIn):
    doc = payload.model_dump()
    doc.update({
        "_id": str(uuid.uuid4()),
        "createdAt": datetime.utcnow(),
    })
    await db.snapshots.insert_one(doc)
    return SnapshotOut(id=doc["_id"], scenario=doc["scenario"], params=doc["params"], result=doc.get("result"), sessionId=doc.get("sessionId"), title=doc.get("title"), createdAt=doc["createdAt"])

@api_router.get("/snapshots", response_model=List[SnapshotOut])
async def list_snapshots(scenario: Optional[str] = None, sessionId: Optional[str] = None):
    q: Dict[str, Any] = {}
    if scenario:
        q["scenario"] = scenario
    if sessionId:
        q["sessionId"] = sessionId
    rows = await db.snapshots.find(q).sort("createdAt", -1).limit(200).to_list(200)
    out: List[SnapshotOut] = []
    for r in rows:
        out.append(SnapshotOut(id=r.get("_id"), scenario=r.get("scenario"), params=r.get("params", {}), result=r.get("result"), sessionId=r.get("sessionId"), title=r.get("title"), createdAt=r.get("createdAt")))
    return out

@api_router.delete("/snapshots/{sid}")
async def delete_snapshot(sid: str):
    res = await db.snapshots.delete_one({"_id": sid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Snapshot not found")
    return {"deleted": True}


# ----------------------------------
# Export ZIP (project helper)
# ----------------------------------
@api_router.get("/export/zip")
async def export_zip(include_node_modules: bool = False):
    """Create a zip of the project (/app) excluding heavy/transient directories by default.
    Returns a downloadable zip file. Set include_node_modules=true to include them (not recommended)."""
    exclude_dirs = {".git", "__pycache__", ".cache", ".pytest_cache", "dist", "build", ".next", ".DS_Store", "node_modules", ".venv"}
    if include_node_modules:
        exclude_dirs.discard("node_modules")

    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".zip")
    tmp_path = tmp.name
    tmp.close()

    with zipfile.ZipFile(tmp_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        # Only include key project paths
        include_paths = [PROJECT_ROOT / "frontend", PROJECT_ROOT / "backend", PROJECT_ROOT / "contracts.md"]
        for base in include_paths:
            if not base.exists():
                continue
            if base.is_file():
                zf.write(base, arcname=str(base.relative_to(PROJECT_ROOT)))
                continue
            for root, dirs, files in os.walk(base):
                # mutate dirs in-place to skip excluded
                dirs[:] = [d for d in dirs if d not in exclude_dirs]
                for f in files:
                    if f.startswith(".") and f not in {".env"}:
                        # skip hidden junk except .env if present
                        continue
                    full = Path(root) / f
                    arc = full.relative_to(PROJECT_ROOT)
                    zf.write(full, arcname=str(arc))

    filename = f"ecosim_project_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.zip"
    task = BackgroundTask(lambda: os.remove(tmp_path))
    return FileResponse(tmp_path, media_type="application/zip", filename=filename, background=task)


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()