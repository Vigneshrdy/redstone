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
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Zap, ArrowUpRight, ArrowDownRight, RefreshCw, HeartPulse } from "lucide-react";
import { Link } from "wouter";

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

function fmtPct(n: number | undefined) { return n !== undefined ? `${(n * 100).toFixed(1)}%` : "—"; }
function fmtRatio(n: number | undefined) { return n !== undefined ? n.toFixed(2) : "—"; }

function healthColor(score: number) {
  if (score >= 70) return { text: "text-emerald-600", bar: "bg-emerald-400", label: "Healthy" };
  if (score >= 45) return { text: "text-amber-600", bar: "bg-amber-400", label: "Caution" };
  return { text: "text-[#DC2626]", bar: "bg-[#DC2626]", label: "At Risk" };
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 shadow-lg text-xs">
      <div className="text-gray-500 mb-1.5 font-medium">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-600">{p.name}:</span>
          <span className="font-semibold text-gray-900">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function PrimaryKpiCard({ label, value, change, isNegativeChange, unit, sublabel, children }: {
  label: string; value?: string; change?: number; isNegativeChange?: boolean;
  unit?: string; sublabel?: string; children?: ReactNode;
}) {
  const up = !isNegativeChange;
  const hasChange = change !== undefined;
  return (
    <div className="bg-white rounded-xl border border-gray-100 px-5 py-4 hover:border-gray-200 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[12px] font-medium text-gray-500 tracking-tight">{label}</span>
        {hasChange && (
          <span className={`flex items-center gap-0.5 text-[11px] font-semibold ${up ? "text-emerald-600" : "text-[#DC2626]"}`}>
            {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
      {value !== undefined && (
        <div className="text-[24px] font-semibold text-gray-900 tracking-tight leading-none">
          {value}
          {unit && <span className="text-[15px] font-normal text-gray-400 ml-1">{unit}</span>}
        </div>
      )}
      {children}
      {sublabel && <div className="text-[11px] text-gray-400 mt-1.5">{sublabel}</div>}
    </div>
  );
}

function SecondaryKpiCard({ label, value, sublabel, status }: {
  label: string; value: string; sublabel?: string; status?: "good" | "warn" | "bad" | "neutral";
}) {
  const valueColor = status === "good" ? "text-emerald-600" : status === "bad" ? "text-[#DC2626]" : status === "warn" ? "text-amber-600" : "text-gray-900";
  return (
    <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 hover:border-gray-200 transition-colors">
      <div className="text-[11px] font-medium text-gray-400 mb-1.5 tracking-tight">{label}</div>
      <div className={`text-[18px] font-semibold leading-none ${valueColor}`}>{value}</div>
      {sublabel && <div className="text-[10px] text-gray-400 mt-1">{sublabel}</div>}
    </div>
  );
}

function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-[13px] font-semibold text-gray-900">{title}</h3>
      {action}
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
  const liqColor = metrics ? healthColor(metrics.liquidityScore) : healthColor(0);

  return (
    <AppLayout>
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-7 h-[56px] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-[15px] font-semibold text-gray-900">Dashboard</h1>
          <p className="text-[11px] text-gray-400">Updated {today}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/input" className="flex items-center gap-1.5 text-[12px] font-medium text-gray-600 hover:text-gray-900 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-gray-300 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />
            Update Data
          </Link>
          <Link href="/recommendations" className="flex items-center gap-1.5 text-[12px] font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 rounded-lg transition-colors">
            <Lightbulb className="w-3.5 h-3.5" />
            View Intelligence
          </Link>
        </div>
      </div>

      <div className="px-7 py-6">
        {/* Primary KPI Row */}
        <div className="grid grid-cols-4 gap-3 mb-3">
          {metricsLoading || !metrics ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 px-5 py-4">
                <Skeleton className="h-3 w-20 mb-3" /><Skeleton className="h-6 w-24 mb-2" /><Skeleton className="h-3 w-14" />
              </div>
            ))
          ) : (
            <>
              {/* Financial Health Score */}
              <PrimaryKpiCard label="Financial Health Score" sublabel={fhsColor.label}>
                <div className="text-[24px] font-semibold text-gray-900 tracking-tight leading-none mb-3">
                  {metrics.financialHealthScore}
                  <span className="text-[15px] font-normal text-gray-400">/100</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${fhsColor.bar}`} style={{ width: `${metrics.financialHealthScore}%` }} />
                </div>
              </PrimaryKpiCard>

              {/* Liquidity Score */}
              <PrimaryKpiCard label="Liquidity Score" sublabel={liqColor.label}>
                <div className="text-[24px] font-semibold text-gray-900 tracking-tight leading-none mb-3">
                  {metrics.liquidityScore}
                  <span className="text-[15px] font-normal text-gray-400">/100</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${liqColor.bar}`} style={{ width: `${metrics.liquidityScore}%` }} />
                </div>
              </PrimaryKpiCard>

              {/* Safe Runway */}
              <PrimaryKpiCard
                label="Safe Runway"
                value={metrics.safeRunwayMonths.toFixed(1)}
                unit="mo"
                change={metrics.runwayChange}
                isNegativeChange={metrics.runwayChange < 0}
                sublabel="At current burn rate"
              />

              {/* Cash Available */}
              <PrimaryKpiCard
                label="Cash Available"
                value={fmt(metrics.cashPosition)}
                change={metrics.cashPositionChange}
                isNegativeChange={metrics.cashPositionChange < 0}
                sublabel="Total liquid assets"
              />
            </>
          )}
        </div>

        {/* Secondary KPI Row */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {metricsLoading || !metrics ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 px-4 py-3">
                <Skeleton className="h-2.5 w-16 mb-2" /><Skeleton className="h-5 w-20" />
              </div>
            ))
          ) : (
            <>
              <SecondaryKpiCard
                label="Current Ratio"
                value={fmtRatio(metrics.currentRatio)}
                sublabel={metrics.currentRatio >= 2 ? "Strong" : metrics.currentRatio >= 1 ? "Adequate" : "Weak"}
                status={metrics.currentRatio >= 2 ? "good" : metrics.currentRatio >= 1 ? "warn" : "bad"}
              />
              <SecondaryKpiCard
                label="Debt Ratio"
                value={fmtPct(metrics.debtRatio)}
                sublabel={metrics.debtRatio < 0.4 ? "Low leverage" : metrics.debtRatio < 0.6 ? "Moderate" : "High"}
                status={metrics.debtRatio < 0.4 ? "good" : metrics.debtRatio < 0.6 ? "warn" : "bad"}
              />
              <SecondaryKpiCard
                label="Profit Margin"
                value={fmtPct(metrics.profitMargin)}
                sublabel={metrics.profitMargin >= 0.1 ? "Healthy" : metrics.profitMargin >= 0 ? "Breakeven" : "Burning cash"}
                status={metrics.profitMargin >= 0.1 ? "good" : metrics.profitMargin >= 0 ? "warn" : "bad"}
              />
              <SecondaryKpiCard
                label="Receivables Risk"
                value={fmtPct(metrics.receivablesRisk)}
                sublabel={metrics.receivablesRisk < 0.2 ? "Low exposure" : metrics.receivablesRisk < 0.4 ? "Moderate" : "High exposure"}
                status={metrics.receivablesRisk < 0.2 ? "good" : metrics.receivablesRisk < 0.4 ? "warn" : "bad"}
              />
              <SecondaryKpiCard
                label="Revenue Growth"
                value={`+${metrics.revenueGrowth.toFixed(1)}%`}
                sublabel="Year-over-year"
                status="good"
              />
            </>
          )}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-12 gap-5">
          {/* Charts — 8 cols */}
          <div className="col-span-8 space-y-5">
            {/* Cash Flow */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <SectionHeader title="Cash Flow Trend" action={<span className="text-[11px] text-gray-400">Last 6 months</span>} />
              {cashflowLoading ? <Skeleton className="h-[180px] w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={cashflow ?? []} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gInflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.12} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gOutflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DC2626" stopOpacity={0.08} />
                        <stop offset="100%" stopColor="#DC2626" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={48} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="inflow" stroke="#10b981" strokeWidth={1.5} fill="url(#gInflow)" name="Inflow" dot={false} />
                    <Area type="monotone" dataKey="outflow" stroke="#DC2626" strokeWidth={1.5} fill="url(#gOutflow)" name="Outflow" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
              <div className="flex items-center gap-5 mt-3">
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><span className="w-3 h-0.5 rounded-full bg-emerald-500 inline-block" />Inflow</div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><span className="w-3 h-0.5 rounded-full bg-[#DC2626] inline-block" />Outflow</div>
              </div>
            </div>

            {/* Revenue vs Expenses */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <SectionHeader title="Revenue vs Expenses" action={<span className="text-[11px] text-gray-400">Monthly comparison</span>} />
              {revExpLoading ? <Skeleton className="h-[180px] w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={revExp ?? []} margin={{ top: 4, right: 4, left: -10, bottom: 0 }} barCategoryGap="32%">
                    <CartesianGrid strokeDasharray="2 4" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={48} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="revenue" fill="#10b981" name="Revenue" radius={[3, 3, 0, 0]} maxBarSize={20} />
                    <Bar dataKey="expenses" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth={1} name="Expenses" radius={[3, 3, 0, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              )}
              <div className="flex items-center gap-5 mt-3">
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />Revenue</div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><span className="w-2.5 h-2.5 rounded-sm bg-gray-200 border border-gray-300 inline-block" />Expenses</div>
              </div>
            </div>

            {/* Runway Projection */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <SectionHeader title="Cash Runway Projection" action={<span className="text-[11px] text-gray-400">12-month forecast</span>} />
              {runwayLoading ? <Skeleton className="h-[180px] w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={runway ?? []} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gRunway" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DC2626" stopOpacity={0.08} />
                        <stop offset="100%" stopColor="#DC2626" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}K`} width={48} />
                    <Tooltip content={<ChartTooltip />} />
                    <ReferenceLine y={0} stroke="#DC2626" strokeDasharray="4 4" strokeOpacity={0.4} />
                    <Area type="monotone" dataKey="cashBalance" stroke="#DC2626" strokeWidth={1.5} fill="url(#gRunway)" name="Cash Balance" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Right sidebar — 4 cols */}
          <div className="col-span-4 space-y-4">
            {/* FSI Card */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <HeartPulse className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Financial Stability Index</h3>
              </div>
              {metricsLoading || !metrics ? <Skeleton className="h-16 rounded-xl" /> : (
                <div>
                  <div className="flex items-end gap-2 mb-2">
                    <span className="text-[32px] font-semibold text-gray-900 leading-none">{metrics.fsi}</span>
                    <span className="text-[13px] text-gray-400 mb-1">/100</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all ${metrics.fsi >= 70 ? "bg-emerald-400" : metrics.fsi >= 45 ? "bg-amber-400" : "bg-[#DC2626]"}`}
                      style={{ width: `${metrics.fsi}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[#DC2626] font-medium">Unstable</span>
                    <span className="text-amber-500 font-medium">Moderate</span>
                    <span className="text-emerald-600 font-medium">Stable</span>
                  </div>
                </div>
              )}
            </div>

            {/* AI Insights */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <Lightbulb className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">AI Insights</h3>
              </div>
              {summaryLoading || !summary ? (
                <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
              ) : (
                <div className="space-y-2">
                  {summary.insights.slice(0, 3).map((insight, i) => (
                    <div key={insight.id} className="group p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-default border border-transparent hover:border-gray-100">
                      <div className="flex items-start gap-2.5">
                        <span className="w-4 h-4 rounded-full bg-gray-100 text-[10px] font-bold text-gray-500 flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                        <div>
                          <div className="text-[12px] font-semibold text-gray-900 leading-snug">{insight.title}</div>
                          <div className="text-[11px] text-gray-500 leading-relaxed mt-0.5">{insight.description}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Alerts */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-amber-50 flex items-center justify-center">
                  <AlertTriangle className="w-3 h-3 text-amber-500" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Alerts</h3>
              </div>
              {summaryLoading || !summary ? (
                <div className="space-y-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
              ) : (
                <div className="space-y-2">
                  {summary.alerts.map((alert) => {
                    const isCrit = alert.severity === "critical";
                    const isWarn = alert.severity === "warning";
                    return (
                      <div key={alert.id} className={`p-3 rounded-lg text-[11px] border ${isCrit ? "bg-red-50 border-red-100" : isWarn ? "bg-amber-50 border-amber-100" : "bg-blue-50 border-blue-100"}`}>
                        <div className={`font-semibold mb-0.5 ${isCrit ? "text-red-700" : isWarn ? "text-amber-700" : "text-blue-700"}`}>{alert.title}</div>
                        <div className={isCrit ? "text-red-500" : isWarn ? "text-amber-600" : "text-blue-600"}>{alert.description}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <Zap className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Quick Actions</h3>
              </div>
              {summaryLoading || !summary ? (
                <div className="space-y-1.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-9 rounded-lg" />)}</div>
              ) : (
                <div className="space-y-1">
                  {summary.insights.filter((i) => i.action).slice(0, 4).map((insight) => (
                    <div key={insight.id} className="flex items-center gap-2.5 text-[11px] text-gray-600 px-2.5 py-2 hover:bg-gray-50 rounded-lg transition-colors cursor-default group">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
                      <span className="leading-snug">{insight.action}</span>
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
