import { useState } from "react";
import AppLayout from "@/app/layouts/AppLayout";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useListScenarios,
  useCreateScenario,
  useDeleteScenario,
  useSimulateScenario,
  getListScenariosQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {
  GitBranch, Plus, Trash2, TrendingDown, TrendingUp, ArrowRight, X,
  Users, Megaphone, Package, CreditCard,
} from "lucide-react";

function fmt(n: number) {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 1_000) return `$${(Math.abs(n) / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

const SCENARIO_TEMPLATES = [
  { type: "hiring" as const, name: "Engineering Hire", monthlyImpact: 18000, description: "Add a senior engineer to the team", icon: Users, color: "bg-blue-50 text-blue-600 border-blue-100" },
  { type: "marketing" as const, name: "Marketing Push", monthlyImpact: 12000, description: "Accelerate paid acquisition spend", icon: Megaphone, color: "bg-purple-50 text-purple-600 border-purple-100" },
  { type: "product" as const, name: "Product Build", monthlyImpact: 22000, description: "Core feature development sprint", icon: Package, color: "bg-amber-50 text-amber-600 border-amber-100" },
  { type: "payments" as const, name: "Delayed Revenue", monthlyImpact: 8000, description: "Enterprise deal slips one quarter", icon: CreditCard, color: "bg-red-50 text-[#DC2626] border-red-100" },
];

function ImpactBadge({ value, label }: { value: number; label: string }) {
  const positive = value >= 0;
  const colorClass = positive
    ? "text-emerald-600 bg-emerald-50 border-emerald-200"
    : "text-[#DC2626] bg-red-50 border-red-200";
  return (
    <div className={`border rounded-lg px-3 py-2 text-center ${colorClass}`}>
      <div className="text-[11px] opacity-60 mb-0.5">{label}</div>
      <div className="text-[14px] font-semibold flex items-center justify-center gap-0.5">
        {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
        {positive ? "+" : ""}{typeof value === "number" && !Number.isInteger(value) ? value.toFixed(1) : value}
      </div>
    </div>
  );
}

export default function Simulation() {
  const qc = useQueryClient();
  const { data: scenarios, isLoading: scenariosLoading } = useListScenarios();
  const createMutation = useCreateScenario();
  const deleteMutation = useDeleteScenario();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { data: simResult, isLoading: simLoading, isError: simError } = useSimulateScenario(
    selectedId ?? 1,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { query: { enabled: selectedId !== null } as any }
  );
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "", type: "hiring" as "hiring" | "marketing" | "product" | "payments",
    monthlyImpact: 10000, description: "",
  });

  async function handleCreate() {
    const row = await createMutation.mutateAsync({ data: form as any });
    qc.invalidateQueries({ queryKey: getListScenariosQueryKey() });
    setShowCreate(false);
    setSelectedId(row.id);
  }

  async function handleDelete(id: number, e: any) {
    e.stopPropagation();
    await deleteMutation.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListScenariosQueryKey() });
    if (selectedId === id) setSelectedId(null);
  }

  const riskLabel = (level: string) =>
    ({ low: "Low", medium: "Medium", high: "High", critical: "Critical" }[level] ?? level);
  const riskColor = (level: string) =>
    level === "low" ? "text-emerald-600" : level === "medium" ? "text-amber-600" : level === "high" ? "text-orange-600" : "text-[#DC2626]";

  return (
    <AppLayout>
      <div className="bg-white border-b border-gray-100 px-7 h-[56px] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-[15px] font-semibold text-gray-900">Decision Simulation</h1>
          <p className="text-[11px] text-gray-400">Model the impact of financial decisions before committing</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 text-[12px] font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> New Scenario
        </button>
      </div>

      <div className="px-7 py-6">
        <div className="grid grid-cols-12 gap-5">
          {/* Sidebar: scenarios list */}
          <div className="col-span-3">
            <h3 className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider mb-3">Saved Scenarios</h3>
            {scenariosLoading ? (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[68px] rounded-xl" />)}</div>
            ) : scenarios?.length === 0 ? (
              <div className="bg-white rounded-xl border border-dashed border-gray-200 p-5 text-center">
                <GitBranch className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                <p className="text-[12px] text-gray-400">No scenarios yet</p>
                <button onClick={() => setShowCreate(true)} className="text-[12px] text-[#DC2626] font-medium mt-1 hover:underline">Create one →</button>
              </div>
            ) : (
              <div className="space-y-2">
                {scenarios?.map((s) => {
                  const active = s.id === selectedId;
                  const positive = s.monthlyImpact <= 0;
                  return (
                    <div
                      key={s.id}
                      onClick={() => setSelectedId(active ? null : s.id)}
                      className={`w-full text-left bg-white rounded-xl border px-4 py-3.5 hover:border-gray-200 cursor-pointer transition-all group ${active ? "border-[#DC2626] ring-1 ring-[#DC2626]/20" : "border-gray-100"}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-gray-900 truncate">{s.name}</div>
                          <div className="text-[11px] text-gray-400 capitalize">{s.type}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`text-[12px] font-semibold ${positive ? "text-emerald-600" : "text-[#DC2626]"}`}>
                            {s.monthlyImpact > 0 ? "+" : ""}{fmt(s.monthlyImpact)}
                          </span>
                          <button onClick={(e) => handleDelete(s.id, e)} className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-[#DC2626] text-gray-400 transition-all">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick templates */}
            <div className="mt-4">
              <h3 className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Templates</h3>
              <div className="space-y-1.5">
                {SCENARIO_TEMPLATES.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.name}
                      onClick={async () => {
                        const row = await createMutation.mutateAsync({ data: { name: t.name, type: t.type as any, monthlyImpact: t.monthlyImpact, description: t.description } });
                        qc.invalidateQueries({ queryKey: getListScenariosQueryKey() });
                        setSelectedId(row.id);
                      }}
                      className={`w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg border text-[12px] font-medium hover:opacity-80 transition-opacity ${t.color}`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <div>
                        <div className="font-semibold">{t.name}</div>
                        <div className="font-normal opacity-70 text-[10px]">+{fmt(t.monthlyImpact)}/mo</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main: simulation result */}
          <div className="col-span-9">
            {!selectedId ? (
              <div className="bg-white rounded-xl border border-dashed border-gray-200 h-full min-h-[400px] flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center">
                  <GitBranch className="w-6 h-6 text-gray-300" />
                </div>
                <div className="text-center">
                  <p className="text-[14px] font-semibold text-gray-700">Select a scenario to simulate</p>
                  <p className="text-[12px] text-gray-400 mt-1">See the before/after impact on runway, risk, and financial health</p>
                </div>
                <button onClick={() => setShowCreate(true)} className="flex items-center gap-1.5 text-[12px] font-medium text-[#DC2626] border border-[#DC2626]/20 bg-red-50 px-3.5 py-1.5 rounded-lg hover:bg-red-100 transition-colors">
                  <Plus className="w-3.5 h-3.5" /> Create first scenario
                </button>
              </div>
            ) : simLoading ? (
              <div className="space-y-5">
                <Skeleton className="h-[120px] rounded-xl" />
                <Skeleton className="h-[240px] rounded-xl" />
              </div>
            ) : simError ? (
              <div className="bg-red-50 border border-red-100 rounded-xl p-5 text-[13px] text-[#DC2626]">
                Failed to load simulation. Check the server is running and refresh.
              </div>
            ) : simResult ? (
              <div className="space-y-5">
                {/* Scenario header */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-[12px] text-gray-400 mb-1">Simulating scenario</div>
                      <h2 className="text-[20px] font-semibold text-gray-900">{simResult.scenario.name}</h2>
                      {simResult.scenario.description && <p className="text-[12px] text-gray-500 mt-1">{simResult.scenario.description}</p>}
                    </div>
                    <div className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border ${
                      simResult.riskImpact === "positive" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : simResult.riskImpact === "neutral" ? "bg-gray-50 text-gray-600 border-gray-200"
                        : "bg-red-50 text-[#DC2626] border-red-200"
                    }`}>
                      {simResult.riskImpact === "positive" ? "↓ Reduces Risk" : simResult.riskImpact === "neutral" ? "→ Neutral" : "↑ Increases Risk"}
                    </div>
                  </div>
                </div>

                {/* Before / After */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">Current State</div>
                    <div className="space-y-3">
                      {[
                        { label: "Cash Position", value: fmt(simResult.baseline.cashPosition) },
                        { label: "Monthly Burn", value: fmt(simResult.baseline.monthlyBurnRate) },
                        { label: "Safe Runway", value: `${simResult.baseline.safeRunwayMonths.toFixed(1)} months` },
                        { label: "Risk Level", value: riskLabel(simResult.baseline.riskLevel), color: riskColor(simResult.baseline.riskLevel) },
                        { label: "Health Score", value: `${simResult.baseline.financialHealthScore}/100` },
                        { label: "FSI", value: `${simResult.baseline.fsi}/100` },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="flex items-center justify-between text-[13px]">
                          <span className="text-gray-500">{label}</span>
                          <span className={`font-semibold ${color ?? "text-gray-900"}`}>{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-[#DC2626]/20 p-5">
                    <div className="text-[11px] font-semibold text-[#DC2626]/60 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <ArrowRight className="w-3 h-3 text-[#DC2626]" /> With Scenario
                    </div>
                    <div className="space-y-3">
                      {([
                        { label: "Cash Position", base: simResult.baseline.cashPosition, now: simResult.withScenario.cashPosition, fmtFn: (v: number) => fmt(v) },
                        { label: "Monthly Burn", base: simResult.baseline.monthlyBurnRate, now: simResult.withScenario.monthlyBurnRate, fmtFn: (v: number) => fmt(v) },
                        { label: "Safe Runway", base: simResult.baseline.safeRunwayMonths, now: simResult.withScenario.safeRunwayMonths, fmtFn: (v: number) => `${v.toFixed(1)} months` },
                        { label: "Health Score", base: simResult.baseline.financialHealthScore, now: simResult.withScenario.financialHealthScore, fmtFn: (v: number) => `${v}/100` },
                        { label: "FSI", base: simResult.baseline.fsi, now: simResult.withScenario.fsi, fmtFn: (v: number) => `${v}/100` },
                      ] as const).map(({ label, base, now, fmtFn }) => {
                        const worse = now < base;
                        const same = now === base;
                        return (
                          <div key={label} className="flex items-center justify-between text-[13px]">
                            <span className="text-gray-500">{label}</span>
                            <div className="flex items-center gap-1.5">
                              <span className={`font-semibold ${same ? "text-gray-900" : worse ? "text-[#DC2626]" : "text-emerald-600"}`}>{fmtFn(now)}</span>
                              {!same && (worse ? <TrendingDown className="w-3 h-3 text-[#DC2626]" /> : <TrendingUp className="w-3 h-3 text-emerald-600" />)}
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-gray-500">Risk Level</span>
                        <span className={`font-semibold ${riskColor(simResult.withScenario.riskLevel)}`}>{riskLabel(simResult.withScenario.riskLevel)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Impact row */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                  <h3 className="text-[13px] font-semibold text-gray-900 mb-4">Impact Summary</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <ImpactBadge value={simResult.runwayImpactMonths} label="Runway (months)" />
                    <ImpactBadge value={simResult.healthScoreImpact ?? 0} label="Health Score" />
                    <ImpactBadge value={simResult.fsiImpact ?? 0} label="FSI" />
                    <ImpactBadge value={simResult.liquidityImpact ?? 0} label="Liquidity" />
                  </div>
                </div>

                {/* Projection chart */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[13px] font-semibold text-gray-900">Cash Balance Projection</h3>
                    <span className="text-[11px] text-gray-400">7-month forecast with scenario applied</span>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={simResult.projectionData ?? []} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gSim" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#DC2626" stopOpacity={0.08} />
                          <stop offset="100%" stopColor="#DC2626" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="2 4" stroke="#F3F4F6" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={48} />
                      <Tooltip formatter={(v: any) => [fmt(v), "Cash Balance"]} />
                      <Area type="monotone" dataKey="cashBalance" stroke="#DC2626" strokeWidth={1.5} fill="url(#gSim)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xl w-[460px] p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[16px] font-semibold text-gray-900">Create Scenario</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Scenario Name</label>
                <input
                  type="text" placeholder="e.g. Hire 2 engineers"
                  value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Type</label>
                <select
                  value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as any }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-colors"
                >
                  <option value="hiring">Hiring</option>
                  <option value="marketing">Marketing</option>
                  <option value="product">Product / Office</option>
                  <option value="payments">Delayed Payments</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Monthly Impact ($)</label>
                <input
                  type="number" placeholder="10000"
                  value={form.monthlyImpact} onChange={(e) => setForm((f) => ({ ...f, monthlyImpact: parseInt(e.target.value) || 0 }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-colors"
                />
                <p className="text-[11px] text-gray-400 mt-1">Positive = additional cost. Negative = savings/additional revenue.</p>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Description (optional)</label>
                <input
                  type="text" placeholder="Brief description"
                  value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-colors"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-[13px] font-medium text-gray-600 hover:border-gray-300 transition-colors">Cancel</button>
                <button
                  onClick={handleCreate} disabled={!form.name || createMutation.isPending}
                  className="flex-1 py-2.5 rounded-lg bg-[#DC2626] text-white text-[13px] font-medium hover:bg-[#B91C1C] disabled:opacity-40 transition-colors"
                >
                  {createMutation.isPending ? "Creating..." : "Create & Simulate"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
