import { useState } from "react";
import AppLayout from "@/app/layouts/AppLayout";
import {
  useGetRecommendations,
  useGetRiskScore,
  getGetRecommendationsQueryKey,
  getGetRiskScoreQueryKey,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle2, Circle, TrendingUp, ShieldCheck, HeartPulse, Lightbulb } from "lucide-react";
import { Link } from "wouter";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

const priorityStyles = {
  high: "bg-[#DC2626] text-white",
  medium: "bg-amber-400 text-white",
  low: "bg-gray-200 text-gray-600",
};

const severityStyles = {
  critical: "bg-red-50 border-red-200 text-[#DC2626]",
  warning: "bg-amber-50 border-amber-200 text-amber-700",
  info: "bg-blue-50 border-blue-200 text-blue-700",
};

const STORAGE_KEY = "redstone_completed_actions";

function useCompletedActions() {
  const [completed, setCompleted] = useState<Set<number>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggle = (id: number) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  return { completed, toggle };
}

function GaugeArc({ score, size = 140 }: { score: number; size?: number }) {
  const color = score >= 70 ? "#10b981" : score >= 45 ? "#f59e0b" : "#DC2626";
  const dash = (score / 100) * 173;
  return (
    <svg viewBox="0 0 140 90" width={size} fill="none">
      <path d="M15 80 A55 55 0 0 1 125 80" stroke="#F3F4F6" strokeWidth="12" strokeLinecap="round" />
      <path
        d="M15 80 A55 55 0 0 1 125 80"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={`${dash} 173`}
        style={{ transition: "stroke-dasharray 0.4s ease" }}
      />
      <text x="70" y="70" textAnchor="middle" fontSize="26" fontWeight="700" fill="#111827">{score}</text>
      <text x="70" y="82" textAnchor="middle" fontSize="8" fill="#9CA3AF">/100</text>
    </svg>
  );
}

export default function Recommendations() {
  const { data: recs, isLoading: recsLoading } = useGetRecommendations({ query: { queryKey: getGetRecommendationsQueryKey() } });
  const { data: riskScore, isLoading: riskLoading } = useGetRiskScore({ query: { queryKey: getGetRiskScoreQueryKey() } });
  const { completed, toggle } = useCompletedActions();

  const sortedActions = recs?.actions.slice().sort((a, b) =>
    PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER] - PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER]
  ) ?? [];

  const pendingActions = sortedActions.filter((a) => !completed.has(a.id));
  const completedActions = sortedActions.filter((a) => completed.has(a.id));
  const progressPct = sortedActions.length > 0
    ? Math.round((completedActions.length / sortedActions.length) * 100)
    : 0;

  return (
    <AppLayout>
      <div className="bg-white border-b border-gray-100 px-7 h-[56px] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-[15px] font-semibold text-gray-900">Intelligence Center</h1>
          <p className="text-[11px] text-gray-400">AI-powered financial intelligence, alerts, and action tracking</p>
        </div>
        <Link href="/health" className="flex items-center gap-1.5 text-[12px] font-medium text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-gray-300 transition-colors">
          <HeartPulse className="w-3.5 h-3.5 text-[#DC2626]" />
          Health Center
        </Link>
      </div>

      <div className="px-7 py-6">
        <div className="grid grid-cols-12 gap-5">
          {/* Left: alerts + actions */}
          <div className="col-span-8 space-y-5">
            {/* Priority Alerts */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-amber-50 flex items-center justify-center">
                  <AlertTriangle className="w-3 h-3 text-amber-500" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Priority Alerts</h3>
              </div>
              {recsLoading ? (
                <div className="space-y-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-[68px] rounded-lg" />)}</div>
              ) : (
                <div className="space-y-2">
                  {recs?.priorityAlerts.map((alert) => {
                    const style = severityStyles[alert.severity as keyof typeof severityStyles] ?? severityStyles.info;
                    return (
                      <div key={alert.id} className={`border rounded-lg px-4 py-3 ${style}`}>
                        <div className="font-semibold text-[13px] mb-0.5">{alert.title}</div>
                        <div className="text-[12px] opacity-80 leading-relaxed">{alert.description}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Progress Tracker */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                    <ShieldCheck className="w-3 h-3 text-[#DC2626]" />
                  </div>
                  <h3 className="text-[13px] font-semibold text-gray-900">Action Progress</h3>
                </div>
                <span className="text-[12px] font-semibold text-gray-500">{completedActions.length}/{sortedActions.length} complete</span>
              </div>
              <div className="mb-4">
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
                  <div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              {/* Pending actions */}
              <div className="space-y-2">
                {pendingActions.map((action) => (
                  <div key={action.id} className="flex items-start gap-3 group p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <button onClick={() => toggle(action.id)} className="mt-0.5 shrink-0 text-gray-300 hover:text-emerald-500 transition-colors">
                      <Circle className="w-[18px] h-[18px]" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-gray-900">{action.title}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priorityStyles[action.priority as keyof typeof priorityStyles]}`}>
                          {action.priority.toUpperCase()}
                        </span>
                        <span className="text-[10px] text-gray-400 border border-gray-200 rounded-full px-2 py-0.5">{action.category}</span>
                      </div>
                      <p className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">{action.description}</p>
                      {action.estimatedImpact && (
                        <div className="flex items-center gap-1 mt-1">
                          <TrendingUp className="w-3 h-3 text-emerald-500" />
                          <span className="text-[11px] text-emerald-600 font-medium">{action.estimatedImpact}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Completed actions */}
              {completedActions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Completed</div>
                  <div className="space-y-1.5">
                    {completedActions.map((action) => (
                      <div key={action.id} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100">
                        <button onClick={() => toggle(action.id)} className="shrink-0 text-emerald-500 hover:text-gray-400 transition-colors">
                          <CheckCircle2 className="w-[18px] h-[18px]" />
                        </button>
                        <span className="text-[12px] font-medium text-emerald-700 line-through opacity-70">{action.title}</span>
                        <span className="ml-auto text-[10px] text-emerald-600 border border-emerald-200 rounded-full px-2 py-0.5">{action.category}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="col-span-4 space-y-4">
            {/* Financial Health Score */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <HeartPulse className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Financial Health Score</h3>
              </div>
              {recsLoading ? <Skeleton className="h-[100px] rounded-xl" /> : (
                <div className="flex flex-col items-center">
                  <GaugeArc score={recs?.financialHealthScore ?? 0} />
                  <div className="text-[12px] text-gray-500 mt-2 text-center leading-relaxed">{recs?.stabilitySummary?.split(".")[0] + "."}</div>
                </div>
              )}
            </div>

            {/* FSI */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <ShieldCheck className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Financial Stability Index</h3>
              </div>
              {recsLoading ? <Skeleton className="h-[100px] rounded-xl" /> : (
                <div>
                  <div className="flex items-end gap-2 mb-2">
                    <span className="text-[32px] font-semibold text-gray-900 leading-none">{recs?.fsi ?? "—"}</span>
                    <span className="text-[13px] text-gray-400 mb-1">/100</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all ${(recs?.fsi ?? 0) >= 70 ? "bg-emerald-400" : (recs?.fsi ?? 0) >= 45 ? "bg-amber-400" : "bg-[#DC2626]"}`}
                      style={{ width: `${recs?.fsi ?? 0}%` }}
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

            {/* Liquidity score */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-[#FEF2F2] flex items-center justify-center">
                  <Lightbulb className="w-3 h-3 text-[#DC2626]" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Liquidity Health</h3>
              </div>
              {recsLoading ? <Skeleton className="h-[80px] rounded-xl" /> : (
                <div className="flex flex-col items-center">
                  <GaugeArc score={recs?.liquidityHealthScore ?? 0} size={120} />
                  <div className={`text-[11px] font-semibold mt-1 px-2 py-0.5 rounded-full ${
                    (recs?.liquidityHealthScore ?? 0) >= 70
                      ? "text-emerald-600 bg-emerald-50"
                      : (recs?.liquidityHealthScore ?? 0) >= 45
                      ? "text-amber-600 bg-amber-50"
                      : "text-[#DC2626] bg-red-50"
                  }`}>
                    {(recs?.liquidityHealthScore ?? 0) >= 70 ? "Strong" : (recs?.liquidityHealthScore ?? 0) >= 45 ? "Moderate" : "Weak"}
                  </div>
                </div>
              )}
            </div>

            {/* Risk Breakdown */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-amber-50 flex items-center justify-center">
                  <AlertTriangle className="w-3 h-3 text-amber-500" />
                </div>
                <h3 className="text-[13px] font-semibold text-gray-900">Risk Breakdown</h3>
              </div>
              {riskLoading ? (
                <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8 rounded" />)}</div>
              ) : (
                <div className="space-y-3">
                  {riskScore?.breakdown.map((item) => (
                    <div key={item.factor}>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-gray-500">{item.factor}</span>
                        <span className={`font-semibold ${item.score > 60 ? "text-[#DC2626]" : item.score > 40 ? "text-amber-600" : "text-emerald-600"}`}>
                          {item.score}/100
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${item.score > 60 ? "bg-[#DC2626]" : item.score > 40 ? "bg-amber-400" : "bg-emerald-400"}`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Stability Summary */}
            {recs?.stabilitySummary && (
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">AI Summary</div>
                <p className="text-[12px] text-gray-600 leading-relaxed">{recs.stabilitySummary}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
