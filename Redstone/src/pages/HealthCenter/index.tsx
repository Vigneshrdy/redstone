import { ReactNode } from "react";
import AppLayout from "@/app/layouts/AppLayout";
import { useGetHealthCenter, useAIAnalysis, useAIHistory, useRunAIAnalysis } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { HeartPulse, ShieldCheck, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Info, Brain, History, RefreshCw } from "lucide-react";
import { Link } from "wouter";

function fmt(n: number) {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 1_000) return `$${(Math.abs(n) / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}
function fmtPct(n: number) { return `${(n * 100).toFixed(1)}%`; }
function fmtRatio(n: number) { return n.toFixed(2); }

function scoreColor(n: number) {
  if (n >= 70) return { text: "text-emerald-600", bar: "bg-emerald-400", label: "Healthy" };
  if (n >= 45) return { text: "text-amber-600", bar: "bg-amber-400", label: "Moderate" };
  return { text: "text-[#DC2626]", bar: "bg-[#DC2626]", label: "At Risk" };
}

function GaugeArc({ score, label, size = 160 }: { score: number; label: string; size?: number }) {
  const c = scoreColor(score);
  const dash = (score / 100) * 173;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 140 90" width={size} fill="none">
        <path d="M15 80 A55 55 0 0 1 125 80" stroke="#F3F4F6" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M15 80 A55 55 0 0 1 125 80"
          stroke={score >= 70 ? "#10b981" : score >= 45 ? "#f59e0b" : "#DC2626"}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash} 173`}
        />
        <text x="70" y="68" textAnchor="middle" fontSize="28" fontWeight="700" fill="#111827">{score}</text>
        <text x="70" y="80" textAnchor="middle" fontSize="8" fill="#9CA3AF">/100</text>
      </svg>
      <div className={`text-[11px] font-semibold px-3 py-1 rounded-full mt-1 ${score >= 70 ? "text-emerald-600 bg-emerald-50" : score >= 45 ? "text-amber-600 bg-amber-50" : "text-[#DC2626] bg-red-50"}`}>
        {c.label}
      </div>
      <div className="text-[12px] text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function MetricRow({ label, value, sublabel, status }: { label: string; value: string; sublabel?: string; status?: "good" | "warn" | "bad" | "neutral" }) {
  const valColor = status === "good" ? "text-emerald-600" : status === "bad" ? "text-[#DC2626]" : status === "warn" ? "text-amber-600" : "text-gray-900";
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-[13px] text-gray-500">{label}</span>
      <div className="text-right">
        <div className={`text-[14px] font-semibold ${valColor}`}>{value}</div>
        {sublabel && <div className="text-[11px] text-gray-400">{sublabel}</div>}
      </div>
    </div>
  );
}

function SectionCard({ title, icon: Icon, iconBg, children }: { title: string; icon: any; iconBg: string; children: ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-5 h-5 rounded-md flex items-center justify-center ${iconBg}`}>
          <Icon className="w-3 h-3" />
        </div>
        <h3 className="text-[13px] font-semibold text-gray-900">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function fmt2(n: number) {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `$${(Math.abs(n) / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

export default function HealthCenter() {
  const { data, isLoading } = useGetHealthCenter();
  const { data: aiData, isLoading: aiLoading } = useAIAnalysis();
  const { data: history, isLoading: histLoading } = useAIHistory();
  const runAnalysis = useRunAIAnalysis();

  const m = data?.metrics;

  const classificationColor = (level: string) => {
    if (level === "low") return "bg-emerald-50 border-emerald-200 text-emerald-700";
    if (level === "moderate") return "bg-amber-50 border-amber-200 text-amber-700";
    if (level === "high") return "bg-orange-50 border-orange-200 text-orange-700";
    return "bg-red-50 border-red-200 text-[#DC2626]";
  };

  return (
    <AppLayout>
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-7 h-[56px] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-[15px] font-semibold text-gray-900">Financial Health Center</h1>
          <p className="text-[11px] text-gray-400">Comprehensive financial health analysis and stability metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/input" className="text-[12px] font-bold text-gray-600 border border-gray-200 px-3 py-1.5 rounded-xl hover:border-gray-300 transition-colors bg-gray-50 hover:bg-white">
            Update Data
          </Link>
          <button
            onClick={() => runAnalysis.mutate({})}
            disabled={runAnalysis.isPending}
            className="flex items-center gap-1.5 text-[12px] font-bold text-gray-700 border border-gray-200 px-3 py-1.5 rounded-xl hover:border-gray-300 transition-colors bg-gray-50 hover:bg-white disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${runAnalysis.isPending ? "animate-spin" : ""}`} />
            Run AI Analysis
          </button>
          <Link href="/recommendations" className="flex items-center gap-1.5 text-[12px] font-bold text-white bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 rounded-xl transition-colors shadow-sm">
            <HeartPulse className="w-3.5 h-3.5" />
            Intelligence
          </Link>
        </div>
      </div>

      <div className="px-7 py-6 space-y-5">
        {/* AI Model Analysis */}
        {aiLoading ? (
          <Skeleton className="h-[120px] rounded-xl" />
        ) : aiData ? (
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-5 h-5 rounded-md bg-purple-50 flex items-center justify-center">
                <Brain className="w-3 h-3 text-purple-600" />
              </div>
              <h3 className="text-[13px] font-semibold text-gray-900">XGBoost AI Analysis</h3>
              <span className="ml-auto text-[11px] text-gray-400">Powered by trained model</span>
            </div>
            <div className="grid grid-cols-4 gap-3 mb-4">
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="text-[11px] text-gray-500 mb-1">AI Runway Prediction</div>
                <div className="text-[20px] font-semibold text-gray-900">{aiData.financial_summary.runway_months} <span className="text-[12px] font-normal text-gray-400">mo</span></div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="text-[11px] text-gray-500 mb-1">Cash Health Score</div>
                <div className="text-[20px] font-semibold text-emerald-600">{aiData.financial_summary.cash_health_score}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="text-[11px] text-gray-500 mb-1">Stress Probability</div>
                <div className={`text-[20px] font-semibold ${aiData.financial_summary.stress_probability > 50 ? "text-[#DC2626]" : "text-amber-600"}`}>{aiData.financial_summary.stress_probability}%</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="text-[11px] text-gray-500 mb-1">Risk Level</div>
                <div className={`text-[14px] font-semibold ${aiData.financial_summary.risk_level === "Critical" || aiData.financial_summary.risk_level === "High" ? "text-[#DC2626]" : aiData.financial_summary.risk_level === "Moderate" ? "text-amber-600" : "text-emerald-600"}`}>{aiData.financial_summary.risk_level}</div>
              </div>
            </div>
            {aiData.top_risk_factors.length > 0 && aiData.top_risk_factors[0] !== "No major financial risks detected" && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-3">
                <div className="text-[11px] font-semibold text-[#DC2626] mb-1.5">Detected Risk Factors</div>
                <ul className="space-y-1">
                  {aiData.top_risk_factors.map((f, i) => (
                    <li key={i} className="text-[12px] text-red-700 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#DC2626] shrink-0" />{f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}

        {/* Executive Summary */}
        {isLoading ? (
          <Skeleton className="h-[160px] rounded-xl" />
        ) : data ? (
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <ShieldCheck className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Executive Summary</h3>
              </div>
              <span className={`text-[12px] font-semibold px-3 py-1 rounded-full border ${classificationColor(data.executiveSummary.classificationLevel)}`}>
                {data.executiveSummary.classification}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-5">
              {/* Strengths */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 uppercase tracking-wider mb-2">
                  <CheckCircle2 className="w-3 h-3" /> Strengths
                </div>
                <ul className="space-y-1.5">
                  {data.executiveSummary.strengths.map((s, i) => (
                    <li key={i} className="text-[12px] text-gray-600 leading-relaxed flex items-start gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-emerald-400 mt-2 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Risks */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#DC2626] uppercase tracking-wider mb-2">
                  <AlertTriangle className="w-3 h-3" /> Risks
                </div>
                <ul className="space-y-1.5">
                  {data.executiveSummary.risks.map((r, i) => (
                    <li key={i} className="text-[12px] text-gray-600 leading-relaxed flex items-start gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#DC2626] mt-2 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Recommendations */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 uppercase tracking-wider mb-2">
                  <Info className="w-3 h-3" /> Recommendations
                </div>
                <ul className="space-y-1.5">
                  {data.executiveSummary.recommendations.map((r, i) => (
                    <li key={i} className="text-[12px] text-gray-600 leading-relaxed flex items-start gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-blue-400 mt-2 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {/* Score gauges row */}
        <div className="grid grid-cols-3 gap-5">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[220px] rounded-xl" />)
          ) : data ? (
            <>
              <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col items-center justify-center">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Financial Health Score</div>
                <GaugeArc score={data.financialHealthScore} label="Overall financial health" />
                <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${scoreColor(data.financialHealthScore).bar}`} style={{ width: `${data.financialHealthScore}%` }} />
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col items-center justify-center">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Financial Stability Index</div>
                <GaugeArc score={data.fsi} label="Stability & resilience" />
                <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${scoreColor(data.fsi).bar}`} style={{ width: `${data.fsi}%` }} />
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col items-center justify-center">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Liquidity Score</div>
                <GaugeArc score={data.liquidityScore} label="Cash & liquidity position" />
                <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${scoreColor(data.liquidityScore).bar}`} style={{ width: `${data.liquidityScore}%` }} />
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Analysis grid */}
        <div className="grid grid-cols-3 gap-5">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[240px] rounded-xl" />)
          ) : m ? (
            <>
              {/* Liquidity Analysis */}
              <SectionCard title="Liquidity Analysis" icon={TrendingUp} iconBg="bg-emerald-50 text-emerald-600">
                <MetricRow
                  label="Current Ratio"
                  value={fmtRatio(m.currentRatio)}
                  sublabel={m.currentRatio >= 2 ? "Excellent" : m.currentRatio >= 1.5 ? "Good" : m.currentRatio >= 1 ? "Adequate" : "Below threshold"}
                  status={m.currentRatio >= 2 ? "good" : m.currentRatio >= 1 ? "warn" : "bad"}
                />
                <MetricRow label="Current Assets" value={fmt(m.currentAssets)} />
                <MetricRow
                  label="Current Liabilities"
                  value={fmt(m.currentLiabilities)}
                  status={m.currentLiabilities > m.currentAssets ? "bad" : "neutral"}
                />
                <MetricRow
                  label="Working Capital"
                  value={`${m.workingCapital >= 0 ? "+" : ""}${fmt(m.workingCapital)}`}
                  sublabel={m.workingCapital >= 0 ? "Positive buffer" : "Negative — needs attention"}
                  status={m.workingCapital >= 0 ? "good" : "bad"}
                />
                <MetricRow label="Safe Runway" value={`${m.safeRunwayMonths >= 99 ? "50+" : m.safeRunwayMonths.toFixed(1)} months`} status={m.safeRunwayMonths >= 12 ? "good" : m.safeRunwayMonths >= 6 ? "warn" : "bad"} />
              </SectionCard>

              {/* Profitability Analysis */}
              <SectionCard title="Profitability Analysis" icon={TrendingUp} iconBg="bg-blue-50 text-blue-600">
                <MetricRow label="Total Revenue" value={fmt(m.totalRevenue)} />
                <MetricRow
                  label="Operating Income"
                  value={`${m.operatingIncome >= 0 ? "+" : ""}${fmt(m.operatingIncome)}`}
                  status={m.operatingIncome >= 0 ? "good" : "bad"}
                />
                <MetricRow
                  label="Net Income"
                  value={`${m.netIncome >= 0 ? "+" : ""}${fmt(m.netIncome)}`}
                  status={m.netIncome >= 0 ? "good" : "bad"}
                />
                <MetricRow
                  label="Profit Margin"
                  value={fmtPct(m.profitMargin)}
                  sublabel={m.profitMargin >= 0.15 ? "Healthy" : m.profitMargin >= 0 ? "Breakeven" : "Burning cash"}
                  status={m.profitMargin >= 0.1 ? "good" : m.profitMargin >= 0 ? "warn" : "bad"}
                />
                <MetricRow label="Monthly Change in Cash" value={`${m.changeInCash >= 0 ? "+" : ""}${fmt(m.changeInCash)}`} status={m.changeInCash >= 0 ? "good" : "warn"} />
              </SectionCard>

              {/* Debt Analysis */}
              <SectionCard title="Debt Analysis" icon={AlertTriangle} iconBg="bg-amber-50 text-amber-600">
                <MetricRow label="Total Liabilities" value={fmt(m.totalLiabilities)} />
                <MetricRow
                  label="Debt Ratio"
                  value={fmtPct(m.debtRatio)}
                  sublabel={m.debtRatio < 0.4 ? "Low leverage" : m.debtRatio < 0.6 ? "Moderate" : "High leverage"}
                  status={m.debtRatio < 0.4 ? "good" : m.debtRatio < 0.6 ? "warn" : "bad"}
                />
                <MetricRow label="Long-Term Debt" value={fmt(m.longTermDebt)} />
                <MetricRow label="Total Assets" value={fmt(m.totalAssets)} />
                <MetricRow
                  label="Net Worth (Equity)"
                  value={`${fmt(m.totalAssets - m.totalLiabilities)}`}
                  status={(m.totalAssets - m.totalLiabilities) > 0 ? "good" : "bad"}
                />
              </SectionCard>
            </>
          ) : null}
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-2 gap-5">
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => <Skeleton className="h-[200px] rounded-xl" />)
          ) : m ? (
            <>
              {/* Asset Stability */}
              <SectionCard title="Asset Stability" icon={ShieldCheck} iconBg="bg-purple-50 text-purple-600">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <MetricRow label="Total Assets" value={fmt(m.totalAssets)} />
                    <MetricRow label="Current Assets" value={fmt(m.currentAssets)} />
                    <MetricRow
                      label="Asset Liquidity"
                      value={m.totalAssets > 0 ? fmtPct(m.currentAssets / m.totalAssets) : "—"}
                      sublabel={m.totalAssets > 0 && m.currentAssets / m.totalAssets >= 0.6 ? "High liquidity" : "Moderate"}
                      status={m.totalAssets > 0 && m.currentAssets / m.totalAssets >= 0.6 ? "good" : "warn"}
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-gray-400 mb-2">Asset Composition</div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px]">
                        <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: m.totalAssets > 0 ? `${Math.round((m.currentAssets / m.totalAssets) * 100)}%` : "0%" }} />
                        </div>
                        <span className="text-gray-500 shrink-0 w-[60px] text-right">Current {m.totalAssets > 0 ? Math.round((m.currentAssets / m.totalAssets) * 100) : 0}%</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div className="h-full bg-gray-400 rounded-full" style={{ width: m.totalAssets > 0 ? `${Math.round(((m.totalAssets - m.currentAssets) / m.totalAssets) * 100)}%` : "0%" }} />
                        </div>
                        <span className="text-gray-500 shrink-0 w-[60px] text-right">Fixed {m.totalAssets > 0 ? Math.round(((m.totalAssets - m.currentAssets) / m.totalAssets) * 100) : 0}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* Receivables Analysis */}
              <SectionCard title="Receivables & Cash Flow Analysis" icon={TrendingDown} iconBg="bg-[#FEF2F2] text-[#DC2626]">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <MetricRow label="Net Receivables" value={fmt(m.netReceivables)} />
                    <MetricRow
                      label="Receivables Risk"
                      value={fmtPct(m.receivablesRisk)}
                      sublabel={m.receivablesRisk < 0.15 ? "Low exposure" : m.receivablesRisk < 0.35 ? "Moderate" : "High exposure"}
                      status={m.receivablesRisk < 0.15 ? "good" : m.receivablesRisk < 0.35 ? "warn" : "bad"}
                    />
                    <MetricRow label="Cash Position" value={fmt(m.cashPosition)} />
                  </div>
                  <div>
                    <MetricRow
                      label="Cash Flow (monthly)"
                      value={`${m.changeInCash >= 0 ? "+" : ""}${fmt(m.changeInCash)}`}
                      status={m.changeInCash >= 0 ? "good" : "warn"}
                    />
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-100 text-[11px] text-gray-500 leading-relaxed">
                      {m.receivablesRisk < 0.15
                        ? "✓ Low receivables exposure relative to cash. Collection risk is minimal."
                        : m.receivablesRisk < 0.35
                        ? "⚠ Moderate receivables exposure. Consider tightening payment terms."
                        : "✕ High receivables-to-cash ratio. Accelerate collections immediately."}
                    </div>
                  </div>
                </div>
              </SectionCard>
            </>
          ) : null}
        </div>
        {/* Prediction History */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-purple-50 flex items-center justify-center">
              <History className="w-3.5 h-3.5 text-purple-600" />
            </div>
            <h3 className="text-[13px] font-black text-gray-900">Prediction History</h3>
            <span className="ml-auto text-[11px] text-gray-400 font-semibold">{history?.length ?? 0} runs</span>
          </div>
          {histLoading ? (
            <Skeleton className="h-[120px] rounded-xl" />
          ) : !history || history.length === 0 ? (
            <div className="text-center py-8">
              <Brain className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-[12px] text-gray-400 font-semibold">No predictions yet</p>
              <p className="text-[11px] text-gray-400 mt-1">Click "Run AI Analysis" to generate predictions</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5 pr-4">#</th>
                    <th className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5 pr-4">Time</th>
                    <th className="text-right text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5 pr-4">AI Runway</th>
                    <th className="text-right text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5 pr-4">Risk</th>
                    <th className="text-right text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5 pr-4">Health Score</th>
                    <th className="text-right text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5 pr-4">Stress %</th>
                    <th className="text-right text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2.5">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((entry, idx) => {
                    const rl = entry.result.financial_summary.risk_level;
                    const rlColor = rl === "Critical" || rl === "High" ? "text-[#DC2626] bg-red-50" : rl === "Moderate" ? "text-amber-600 bg-amber-50" : "text-emerald-600 bg-emerald-50";
                    const ts = new Date(entry.timestamp);
                    const timeStr = ts.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
                    const dateStr = ts.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    return (
                      <tr key={entry.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors ${idx === 0 ? "bg-purple-50/30" : ""}`}>
                        <td className="py-2.5 pr-4 font-black text-gray-300">#{entry.id}</td>
                        <td className="py-2.5 pr-4 text-gray-500 font-semibold">
                          <div>{dateStr}</div>
                          <div className="text-[10px] text-gray-400">{timeStr}</div>
                        </td>
                        <td className="py-2.5 pr-4 text-right font-black text-gray-900">
                          {entry.result.financial_summary.runway_months} <span className="text-gray-400 font-semibold">mo</span>
                        </td>
                        <td className="py-2.5 pr-4 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${rlColor}`}>{rl}</span>
                        </td>
                        <td className="py-2.5 pr-4 text-right font-black text-gray-700">
                          {entry.result.financial_summary.cash_health_score}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-semibold text-gray-600">
                          {entry.result.financial_summary.stress_probability}%
                        </td>
                        <td className="py-2.5 text-right font-semibold text-gray-600">
                          {fmt2(entry.inputs.totalRevenue)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
