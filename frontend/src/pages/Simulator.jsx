import React, { useEffect, useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card.jsx";
import { Slider } from "../components/ui/slider.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select.jsx";
import { Button } from "../components/ui/button.jsx";
import { Badge } from "../components/ui/badge.jsx";
import KPIStat from "../components/KPIStat.jsx";
import MiniChart from "../components/MiniChart.jsx";
import { defaults, simulateUrban, simulateRenewable, storage, IMAGES } from "../mock.js";
import { Sparkles, Image as ImageIcon, RefreshCcw, Save, Undo2, Trash2, Download } from "lucide-react";
import { useToast } from "../hooks/use-toast.js";
import api, { API_BASE } from "../lib/api.js";
import { getSessionId } from "../lib/session.js";

function LabeledSlider({ label, value, onChange, min = 0, max = 100, step = 1, unit = "" }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-medium">{value}{unit}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={(v) => onChange(v[0])} />
    </div>
  );
}

function Header() {
  const downloadZip = () => {
    // trigger file download; relies on env-backed API_BASE
    const href = `${API_BASE}/export/zip`;
    const a = document.createElement("a");
    a.href = href;
    a.download = "ecosim_project.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">EcoSim Prototype</h1>
        <p className="text-sm text-muted-foreground">Explore Urban Growth and Renewable Transition scenarios in real time.</p>
      </div>
      <div className="flex items-center gap-3">
        <img src={IMAGES.city1} alt="sustainable city" className="h-12 w-12 rounded object-cover border" />
        <img src={IMAGES.solar} alt="solar" className="h-12 w-12 rounded object-cover border" />
        <img src={IMAGES.wind} alt="wind" className="h-12 w-12 rounded object-cover border" />
        <Button variant="outline" className="ml-2 gap-2" onClick={downloadZip}>
          <Download size={16} /> Export ZIP
        </Button>
      </div>
    </div>
  );
}

function AISuggestions({ kind, params }) {
  const { toast } = useToast();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchIdeas = async () => {
    setLoading(true);
    try {
      const payload =
        kind === "urban"
          ? { kind, params: { density: params.density, greenSpace: params.greenSpace, transit: params.transit } }
          : { kind, params: { solarMW: params.solarMW, windMW: params.windMW, storageMWh: params.storageMWh } };
      const { data } = await api.post("/ai/suggestions", payload);
      setIdeas(data.ideas || []);
    } catch (e) {
      toast({ title: "Could not fetch suggestions", description: "Backend request failed. Using empty suggestions.", variant: "destructive" });
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // fetch once per tab switch; avoid spamming requests on every slider change
    fetchIdeas();
    // eslint-disable-next-line
  }, [kind]);

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles size={16} className="text-amber-600" /> AI suggestions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {ideas.length === 0 && !loading && (
          <div className="text-sm text-muted-foreground">No suggestions yet. Click regenerate.</div>
        )}
        <ul className="list-disc pl-5 text-sm">
          {ideas.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
        <div className="pt-2">
          <Button variant="secondary" onClick={fetchIdeas} className="gap-2" disabled={loading}>
            <RefreshCcw size={16} /> {loading ? "Fetching..." : "Regenerate"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function UrbanTab() {
  const { toast } = useToast();
  const [params, setParams] = useState(() => storage.load("ecosim:urban", defaults.urban));
  const [snapshots, setSnapshots] = useState([]);
  const sessionId = useMemo(() => getSessionId(), []);

  const result = useMemo(() => simulateUrban(params), [params]);

  useEffect(() => {
    storage.save("ecosim:urban", params);
  }, [params]);

  const loadSnapshots = async () => {
    try {
      const { data } = await api.get("/snapshots", { params: { scenario: "urban", sessionId } });
      setSnapshots(data || []);
    } catch (e) {
      toast({ title: "Could not load snapshots", description: "Backend request failed.", variant: "destructive" });
    }
  };

  useEffect(() => { loadSnapshots(); /* on mount */ // eslint-disable-next-line
  }, []);

  const saveShot = async () => {
    try {
      const payload = { scenario: "urban", params, result: { kpi: result.kpi }, sessionId, title: undefined };
      await api.post("/snapshots", payload);
      await loadSnapshots();
      toast({ title: "Snapshot saved", description: "Stored on server." });
    } catch (e) {
      toast({ title: "Save failed", description: "Could not store snapshot.", variant: "destructive" });
    }
  };

  const deleteShot = async (id) => {
    try {
      await api.delete(`/snapshots/${id}`);
      await loadSnapshots();
    } catch (e) {
      toast({ title: "Delete failed", description: "Could not delete snapshot.", variant: "destructive" });
    }
  };

  const reset = () => setParams(defaults.urban);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1 border-teal-200">
        <CardHeader>
          <CardTitle className="text-base">Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <LabeledSlider label="Housing Density" value={params.density} onChange={(v) => setParams({ ...params, density: v })} />
          <LabeledSlider label="Green Space" value={params.greenSpace} onChange={(v) => setParams({ ...params, greenSpace: v })} unit="%" />
          <LabeledSlider label="Transit Investment" value={params.transit} onChange={(v) => setParams({ ...params, transit: v })} />
          <LabeledSlider label="Zoning Flexibility" value={params.zoningFlex} onChange={(v) => setParams({ ...params, zoningFlex: v })} />
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground flex items-center justify-between">
              Years
              <Badge variant="secondary">{params.years}</Badge>
            </div>
            <Select value={String(params.years)} onValueChange={(v) => setParams({ ...params, years: Number(v) })}>
              <SelectTrigger><SelectValue placeholder="Years" /></SelectTrigger>
              <SelectContent>
                {[10, 15, 20, 25, 30].map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={saveShot} className="bg-teal-600 hover:bg-teal-700 text-white gap-2">
              <Save size={16} /> Save Snapshot
            </Button>
            <Button variant="ghost" onClick={reset} className="gap-2">
              <Undo2 size={16} /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <KPIStat title="Total Housing" value={result.kpi.totalHousingUnits.toLocaleString()} unit=" units" delta={Math.round((params.density - 50) / 2)} />
          <KPIStat title="Commute Time" value={result.kpi.commuteMins} unit=" mins" delta={-Math.round((params.transit - 50) / 3)} goodIsUp={false} />
          <KPIStat title="Per-capita CO₂" value={result.kpi.perCapitaCO2} unit=" t" delta={-Math.round((params.greenSpace - 25) / 2)} goodIsUp={false} />
          <KPIStat title="Tree Canopy" value={result.kpi.treeCanopyPct} unit=" %" delta={Math.round((params.greenSpace - 25) / 2)} />
          <KPIStat title="Livability Index" value={result.kpi.livability} unit=" /100" delta={Math.round((params.transit + params.greenSpace - params.density) / 5)} />
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ImageIcon size={16} className="text-teal-700" /> Emissions over time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MiniChart
              data={result.series.map((p) => ({ x: p.year, y: p.co2 }))}
              stroke="#0f766e"
              fill="rgba(20, 184, 166, 0.15)"
              yLabel="tCO₂e / capita"
            />
          </CardContent>
        </Card>

        <AISuggestions kind="urban" params={params} />

        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Snapshots</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {snapshots.length === 0 ? (
              <div className="text-sm text-muted-foreground">No snapshots yet. Save to compare.</div>
            ) : (
              snapshots.map((s) => {
                const kpi = s.kpi || (s.result && s.result.kpi) || {};
                return (
                  <div key={s.id} className="border rounded p-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Livability {kpi.livability}</div>
                      <div className="text-xs text-muted-foreground">Commute {kpi.commuteMins}m · Canopy {kpi.treeCanopyPct}%</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{(s.params && s.params.years) || "-"}y</Badge>
                      <Button variant="ghost" size="icon" onClick={() => deleteShot(s.id)} aria-label="Delete snapshot">
                        <Trash2 size={16} className="text-rose-600" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RenewableTab() {
  const { toast } = useToast();
  const [params, setParams] = useState(() => storage.load("ecosim:ren", defaults.renewable));
  const [snapshots, setSnapshots] = useState([]);
  const sessionId = useMemo(() => getSessionId(), []);
  const result = useMemo(() => simulateRenewable(params), [params]);

  useEffect(() => { storage.save("ecosim:ren", params); }, [params]);

  const loadSnapshots = async () => {
    try {
      const { data } = await api.get("/snapshots", { params: { scenario: "renewable", sessionId } });
      setSnapshots(data || []);
    } catch (e) {
      toast({ title: "Could not load snapshots", description: "Backend request failed.", variant: "destructive" });
    }
  };

  useEffect(() => { loadSnapshots(); /* on mount */ // eslint-disable-next-line
  }, []);

  const saveShot = async () => {
    try {
      const payload = { scenario: "renewable", params, result: { kpi: result.kpi }, sessionId };
      await api.post("/snapshots", payload);
      await loadSnapshots();
      toast({ title: "Snapshot saved", description: "Stored on server." });
    } catch (e) {
      toast({ title: "Save failed", description: "Could not store snapshot.", variant: "destructive" });
    }
  };

  const deleteShot = async (id) => {
    try {
      await api.delete(`/snapshots/${id}`);
      await loadSnapshots();
    } catch (e) {
      toast({ title: "Delete failed", description: "Could not delete snapshot.", variant: "destructive" });
    }
  };

  const reset = () => setParams(defaults.renewable);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1 border-amber-200">
        <CardHeader>
          <CardTitle className="text-base">Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <LabeledSlider label="Solar Capacity" value={params.solarMW} onChange={(v) => setParams({ ...params, solarMW: v })} min={50} max={800} step={10} unit=" MW" />
          <LabeledSlider label="Wind Capacity" value={params.windMW} onChange={(v) => setParams({ ...params, windMW: v })} min={50} max={1000} step={10} unit=" MW" />
          <LabeledSlider label="Storage Size" value={params.storageMWh} onChange={(v) => setParams({ ...params, storageMWh: v })} min={50} max={1000} step={10} unit=" MWh" />
          <LabeledSlider label="PV Adoption" value={params.adoption} onChange={(v) => setParams({ ...params, adoption: v })} unit="%" />
          <LabeledSlider label="Efficiency" value={params.efficiency} onChange={(v) => setParams({ ...params, efficiency: v })} unit="%" />

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground flex items-center justify-between">
              Years
              <Badge variant="secondary">{params.years}</Badge>
            </div>
            <Select value={String(params.years)} onValueChange={(v) => setParams({ ...params, years: Number(v) })}>
              <SelectTrigger><SelectValue placeholder="Years" /></SelectTrigger>
              <SelectContent>
                {[10, 12, 15, 20, 25].map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={saveShot} className="bg-amber-600 hover:bg-amber-700 text-white gap-2">
              <Save size={16} /> Save Snapshot
            </Button>
            <Button variant="ghost" onClick={reset} className="gap-2">
              <Undo2 size={16} /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPIStat title="RE Share" value={result.kpi.reShare} unit=" %" delta={Math.round((params.solarMW + params.windMW) / 50)} />
          <KPIStat title="Grid CO₂" value={result.kpi.gridCO2} unit=" Mt" delta={-Math.round((params.efficiency + params.adoption) / 4)} goodIsUp={false} />
          <KPIStat title="RE Gen" value={result.kpi.annualREGen} unit=" GWh" delta={Math.round(params.storageMWh / 20)} />
          <KPIStat title="Reliability" value={result.kpi.gridReliability} unit=" /100" delta={Math.round(params.storageMWh / 30)} />
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ImageIcon size={16} className="text-amber-700" /> Renewable generation over time
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <MiniChart
              data={result.series.map((p) => ({ x: p.year, y: p.totalRE }))}
              stroke="#b45309"
              fill="rgba(245, 158, 11, 0.15)"
              yLabel="GWh"
            />
            <div className="flex gap-4 text-xs text-muted-foreground">
              <div>Solar last: <span className="font-medium text-teal-700">{result.series.at(-1).solar}</span> GWh</div>
              <div>Wind last: <span className="font-medium text-amber-700">{result.series.at(-1).wind}</span> GWh</div>
              <div>Storage shift: <span className="font-medium">{result.series.at(-1).storageShift}</span> GWh</div>
            </div>
          </CardContent>
        </Card>

        <AISuggestions kind="renewable" params={params} />

        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Snapshots</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {snapshots.length === 0 ? (
              <div className="text-sm text-muted-foreground">No snapshots yet. Save to compare.</div>
            ) : (
              snapshots.map((s) => {
                const kpi = s.kpi || (s.result && s.result.kpi) || {};
                return (
                  <div key={s.id} className="border rounded p-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">RE Share {kpi.reShare}%</div>
                      <div className="text-xs text-muted-foreground">CO₂ {kpi.gridCO2} · Rel {kpi.gridReliability}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{(s.params && s.params.years) || "-"}y</Badge>
                      <Button variant="ghost" size="icon" onClick={() => deleteShot(s.id)} aria-label="Delete snapshot">
                        <Trash2 size={16} className="text-rose-600" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Simulator() {
  const [tab, setTab] = useState("urban");
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <Header />
      <Tabs value={tab} onValueChange={setTab} className="mt-2">
        <TabsList className="grid grid-cols-2 w-full md:w-auto">
          <TabsTrigger value="urban">Urban Growth</TabsTrigger>
          <TabsTrigger value="renewable">Renewable Transition</TabsTrigger>
        </TabsList>
        <TabsContent value="urban" className="mt-6">
          <UrbanTab />
        </TabsContent>
        <TabsContent value="renewable" className="mt-6">
          <RenewableTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}