import { ReactNode } from "react";
import AppLayout from "@/app/layouts/AppLayout";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetDashboardMetrics,
  useGetCashflowTrend,
  useGetRevenueExpenses,
  useGetRunwayProjection,
  useGetDashboardSummary,
  getGetDashboardMetricsQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import {
  AlertTriangle, Lightbulb, Zap,
  ArrowUpRight, ArrowDownRight, RefreshCw, HeartPulse, Activity,
} from "lucide-react";
import { Link } from "wouter";

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}
function fmtPct(n: number | undefined) { return n !== undefined ? `${(n * 100).toFixed(1)}%` : "—"; }
function fmtRatio(n: number | undefined) { return n !== undefined ? n.toFixed(2) : "—"; }

function riskColor(score: number) {
  if (score < 30) return { bg: "bg-emerald-500", text: "text-emerald-600", label: "Low Risk", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  if (score < 55) return { bg: "bg-amber-400", text: "text-amber-600", label: "Medium", badge: "bg-amber-50 text-amber-700 border-amber-200" };
  if (score < 75) return { bg: "bg-orange-500", text: "text-orange-600", label: "High Risk", badge: "bg-orange-50 text-orange-700 border-orange-200" };
  return { bg: "bg-[#DC2626]", text: "text-[#DC2626]", label: "Critical", badge: "bg-red-50 text-[#DC2626] border-red-200" };
}

function healthColor(score: number) {
  if (score >= 70) return { bar: "bg-emerald-500", text: "text-emerald-600", label: "Healthy" };
  if (score >= 45) return { bar: "bg-amber-400", text: "text-amber-600", label: "Caution" };
  return { bar: "bg-[#DC2626]", text: "text-[#DC2626]", label: "At Risk" };
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-xl text-xs">
      <div className="text-gray-400 mb-2 font-semibold">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2.5 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-gray-500">{p.name}:</span>
          <span className="font-bold text-gray-900">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function StatCard({ label, value, sub, change, positive, children }: {
  label: string; value?: string; sub?: string; change?: number; positive?: boolean; children?: ReactNode;
}) {
  const hasChange = change !== undefined;
  const up = positive ?? (change !== undefined ? change >= 0 : true);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
        {hasChange && (
          <span className={`flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full ${up ? "text-emerald-700 bg-emerald-50" : "text-[#DC2626] bg-red-50"}`}>
            {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
      {value && (
        <div className="text-[26px] font-black text-gray-900 tracking-tight leading-none mb-1">{value}</div>
      )}
      {children}
      {sub && <div className="text-[11px] text-gray-400 mt-2 font-semibold">{sub}</div>}
    </div>
  );
}

function MiniStatCard({ label, value, sublabel, status }: {
  label: string; value: string; sublabel?: string; status?: "good" | "warn" | "bad" | "neutral";
}) {
  const valueColor = status === "good" ? "text-emerald-600" : status === "bad" ? "text-[#DC2626]" : status === "warn" ? "text-amber-600" : "text-gray-900";
  return (
    <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{label}</div>
      <div className={`text-[17px] font-black leading-none ${valueColor}`}>{value}</div>
      {sublabel && <div className="text-[10px] text-gray-400 mt-1.5 font-semibold">{sublabel}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useGetDashboardMetrics({ query: { queryKey: getGetDashboardMetricsQueryKey() } });
  const { data: cashflow, isLoading: cashflowLoading } = useGetCashflowTrend();
  const { data: revExp, isLoading: revExpLoading } = useGetRevenueExpenses();
  const { data: runway, isLoading: runwayLoading } = useGetRunwayProjection();
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });

  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const fhsColor = metrics ? healthColor(metrics.financialHealthScore) : healthColor(0);
  const risk = metrics ? riskColor(metrics.riskScore) : riskColor(0);

  return (
    <AppLayout>
      <div className="bg-white border-b border-gray-100 px-7 h-[58px] flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-[15px] font-black text-gray-900 tracking-tight">Overview</h1>
          <p className="text-[11px] text-gray-400 font-semibold">{today}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/input" className="flex items-center gap-1.5 text-[12px] font-bold text-gray-600 hover:text-gray-900 border border-gray-200 px-3 py-1.5 rounded-xl hover:border-gray-300 transition-all bg-gray-50 hover:bg-white">
            <RefreshCw className="w-3.5 h-3.5" />
            Update
          </Link>
          <Link href="/health" className="flex items-center gap-1.5 text-[12px] font-bold text-white bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 rounded-xl transition-all shadow-sm">
            <Activity className="w-3.5 h-3.5" />
            Health Center
          </Link>
        </div>
      </div>

      <div className="px-7 py-5">
        {/* Hero KPI row */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          {metricsLoading || !metrics ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <Skeleton className="h-2.5 w-20 mb-3" /><Skeleton className="h-7 w-28 mb-2" /><Skeleton className="h-2 w-14" />
              </div>
            ))
          ) : (
            <>
              <StatCard label="Health Score" sub={fhsColor.label}>
                <div className="text-[26px] font-black text-gray-900 tracking-tight leading-none mb-3">
                  {metrics.financialHealthScore}
                  <span className="text-[14px] font-semibold text-gray-400">/100</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${fhsColor.bar}`} style={{ width: `${metrics.financialHealthScore}%` }} />
                </div>
              </StatCard>

              <StatCard
                label="Safe Runway"
                value={`${metrics.safeRunwayMonths.toFixed(1)} mo`}
                change={metrics.runwayChange}
                positive={metrics.runwayChange >= 0}
                sub="At current burn rate"
              />

              <StatCard
                label="Cash Available"
                value={fmt(metrics.cashPosition)}
                change={metrics.cashPositionChange}
                positive={metrics.cashPositionChange >= 0}
                sub="Total liquid assets"
              />

              <StatCard label="Risk Level">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="text-[26px] font-black text-gray-900 leading-none">{metrics.riskScore}</span>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${risk.badge}`}>{risk.label}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${risk.bg}`} style={{ width: `${metrics.riskScore}%` }} />
                </div>
              </StatCard>
            </>
          )}
        </div>

        {/* Secondary metrics */}
        <div className="grid grid-cols-5 gap-3 mb-5">
          {metricsLoading || !metrics ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
                <Skeleton className="h-2 w-16 mb-2" /><Skeleton className="h-5 w-20" />
              </div>
            ))
          ) : (
            <>
              <MiniStatCard label="Current Ratio" value={fmtRatio(metrics.currentRatio)}
                sublabel={metrics.currentRatio >= 2 ? "Strong" : metrics.currentRatio >= 1 ? "Adequate" : "Weak"}
                status={metrics.currentRatio >= 2 ? "good" : metrics.currentRatio >= 1 ? "warn" : "bad"} />
              <MiniStatCard label="Debt Ratio" value={fmtPct(metrics.debtRatio)}
                sublabel={metrics.debtRatio < 0.4 ? "Low leverage" : metrics.debtRatio < 0.6 ? "Moderate" : "High"}
                status={metrics.debtRatio < 0.4 ? "good" : metrics.debtRatio < 0.6 ? "warn" : "bad"} />
              <MiniStatCard label="Profit Margin" value={fmtPct(metrics.profitMargin)}
                sublabel={metrics.profitMargin >= 0.1 ? "Healthy" : metrics.profitMargin >= 0 ? "Breakeven" : "Burning"}
                status={metrics.profitMargin >= 0.1 ? "good" : metrics.profitMargin >= 0 ? "warn" : "bad"} />
              <MiniStatCard label="Receivables Risk" value={fmtPct(metrics.receivablesRisk)}
                sublabel={metrics.receivablesRisk < 0.2 ? "Low" : metrics.receivablesRisk < 0.4 ? "Moderate" : "High"}
                status={metrics.receivablesRisk < 0.2 ? "good" : metrics.receivablesRisk < 0.4 ? "warn" : "bad"} />
              <MiniStatCard label="FSI Score" value={`${metrics.fsi}/100`}
                sublabel={metrics.fsi >= 70 ? "Stable" : metrics.fsi >= 45 ? "Moderate" : "Unstable"}
                status={metrics.fsi >= 70 ? "good" : metrics.fsi >= 45 ? "warn" : "bad"} />
            </>
          )}
        </div>

        {/* Charts + Sidebar */}
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-8 space-y-4">
            {/* Cash Flow */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-[13px] font-black text-gray-900">Cash Flow Trend</h3>
                  <p className="text-[11px] text-gray-400 font-semibold mt-0.5">Last 6 months</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-semibold"><span className="w-3 h-1.5 rounded-sm bg-emerald-500 inline-block" />Inflow</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-semibold"><span className="w-3 h-1.5 rounded-sm bg-[#DC2626] inline-block" />Outflow</div>
                </div>
              </div>
              {cashflowLoading ? <Skeleton className="h-[160px] w-full rounded-xl" /> : (
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={cashflow ?? []} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gInflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gOutflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DC2626" stopOpacity={0.1} />
                        <stop offset="100%" stopColor="#DC2626" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 6" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94A3B8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={44} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="inflow" stroke="#10b981" strokeWidth={2} fill="url(#gInflow)" name="Inflow" dot={false} />
                    <Area type="monotone" dataKey="outflow" stroke="#DC2626" strokeWidth={2} fill="url(#gOutflow)" name="Outflow" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Revenue vs Expenses */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-[13px] font-black text-gray-900">Revenue vs Expenses</h3>
                  <p className="text-[11px] text-gray-400 font-semibold mt-0.5">Monthly comparison</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-semibold"><span className="w-3 h-1.5 rounded-sm bg-emerald-500 inline-block" />Revenue</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-semibold"><span className="w-3 h-1.5 rounded-sm bg-gray-200 border border-gray-300 inline-block" />Expenses</div>
                </div>
              </div>
              {revExpLoading ? <Skeleton className="h-[160px] w-full rounded-xl" /> : (
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={revExp ?? []} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barCategoryGap="36%">
                    <CartesianGrid strokeDasharray="3 6" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94A3B8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={44} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="revenue" fill="#10b981" name="Revenue" radius={[4, 4, 0, 0]} maxBarSize={22} opacity={0.85} />
                    <Bar dataKey="expenses" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth={1} name="Expenses" radius={[4, 4, 0, 0]} maxBarSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Runway Projection */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-[13px] font-black text-gray-900">Cash Runway Projection</h3>
                  <p className="text-[11px] text-gray-400 font-semibold mt-0.5">12-month forecast at current burn</p>
                </div>
              </div>
              {runwayLoading ? <Skeleton className="h-[160px] w-full rounded-xl" /> : (
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={runway ?? []} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gRunway" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DC2626" stopOpacity={0.12} />
                        <stop offset="100%" stopColor="#DC2626" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 6" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94A3B8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={44} />
                    <Tooltip content={<ChartTooltip />} />
                    <ReferenceLine y={0} stroke="#DC2626" strokeDasharray="4 4" strokeOpacity={0.4} />
                    <Area type="monotone" dataKey="cashBalance" stroke="#DC2626" strokeWidth={2} fill="url(#gRunway)" name="Cash Balance" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Right panel */}
          <div className="col-span-4 space-y-4">
            {/* FSI */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-[#FEF2F2] flex items-center justify-center">
                  <HeartPulse className="w-3.5 h-3.5 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-black text-gray-900">Stability Index</h3>
              </div>
              {metricsLoading || !metrics ? <Skeleton className="h-16 rounded-xl" /> : (
                <>
                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="text-[36px] font-black text-gray-900 leading-none">{metrics.fsi}</span>
                    <span className="text-[14px] text-gray-400 font-semibold">/100</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2.5">
                    <div className={`h-full rounded-full transition-all ${metrics.fsi >= 70 ? "bg-emerald-500" : metrics.fsi >= 45 ? "bg-amber-400" : "bg-[#DC2626]"}`}
                      style={{ width: `${metrics.fsi}%` }} />
                  </div>
                  <div className="flex justify-between text-[9px] font-black uppercase tracking-wider">
                    <span className="text-[#DC2626]">Unstable</span>
                    <span className="text-amber-500">Moderate</span>
                    <span className="text-emerald-600">Stable</span>
                  </div>
                </>
              )}
            </div>

            {/* AI Insights */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-[#FEF2F2] flex items-center justify-center">
                  <Lightbulb className="w-3.5 h-3.5 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-black text-gray-900">AI Insights</h3>
              </div>
              {summaryLoading || !summary ? (
                <div className="space-y-2.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>
              ) : (
                <div className="space-y-2">
                  {summary.insights.slice(0, 3).map((insight, i) => (
                    <div key={insight.id} className="flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-gray-50 transition-colors cursor-default">
                      <span className="w-5 h-5 rounded-lg bg-gray-100 text-[10px] font-black text-gray-500 flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                      <div>
                        <div className="text-[12px] font-black text-gray-900 leading-snug">{insight.title}</div>
                        <div className="text-[11px] text-gray-500 leading-relaxed mt-0.5">{insight.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Alerts */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <h3 className="text-[13px] font-black text-gray-900">Alerts</h3>
              </div>
              {summaryLoading || !summary ? (
                <div className="space-y-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>
              ) : summary.alerts.length === 0 ? (
                <div className="text-[12px] text-gray-400 text-center py-4">No active alerts</div>
              ) : (
                <div className="space-y-2">
                  {summary.alerts.map((alert) => {
                    const isCrit = alert.severity === "critical";
                    const isWarn = alert.severity === "warning";
                    return (
                      <div key={alert.id} className={`p-3 rounded-xl text-[11px] border ${isCrit ? "bg-red-50 border-red-100" : isWarn ? "bg-amber-50 border-amber-100" : "bg-blue-50 border-blue-100"}`}>
                        <div className={`font-black mb-0.5 ${isCrit ? "text-red-700" : isWarn ? "text-amber-700" : "text-blue-700"}`}>{alert.title}</div>
                        <div className={`leading-relaxed ${isCrit ? "text-red-500" : isWarn ? "text-amber-600" : "text-blue-600"}`}>{alert.description}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-[#FEF2F2] flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-black text-gray-900">Quick Actions</h3>
              </div>
              {summaryLoading || !summary ? (
                <div className="space-y-1.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-9 rounded-xl" />)}</div>
              ) : (
                <div className="space-y-1">
                  {summary.insights.filter((i) => i.action).slice(0, 4).map((insight) => (
                    <div key={insight.id} className="flex items-center gap-2.5 text-[11px] text-gray-600 px-2.5 py-2 hover:bg-gray-50 rounded-xl transition-colors cursor-default group">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" />
                      <span className="leading-snug font-semibold">{insight.action}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
