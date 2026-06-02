import { useState, useEffect } from "react";
import AppLayout from "@/app/layouts/AppLayout";
import { useGetFinancialProfile, useUpdateFinancialProfile, getGetFinancialProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const STEPS = [
  { key: "revenue", label: "Revenue & Profitability", short: "Revenue" },
  { key: "liquidity", label: "Liquidity Position", short: "Liquidity" },
  { key: "balance", label: "Balance Sheet", short: "Balance Sheet" },
  { key: "planned", label: "Planned & Confidence", short: "Confidence" },
];

function fmt(n: number) {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 1_000) return `$${(Math.abs(n) / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

interface FormState {
  totalRevenue: number;
  totalOperatingExpenses: number;
  netIncome: number;
  cashPosition: number;
  changeInCash: number;
  netReceivables: number;
  totalAssets: number;
  totalLiabilities: number;
  currentAssets: number;
  currentLiabilities: number;
  longTermDebt: number;
  revenueConfidence: number;
  plannedExpenses: number;
}

function computePreview(form: FormState) {
  const { cashPosition, totalRevenue, totalOperatingExpenses, netIncome,
    currentAssets, currentLiabilities, totalAssets, totalLiabilities,
    netReceivables, revenueConfidence, plannedExpenses } = form;

  const adjustedRevenue = totalRevenue * (revenueConfidence / 100);
  const netBurn = Math.max(0, totalOperatingExpenses + plannedExpenses - adjustedRevenue);
  const safeRunwayMonths = netBurn > 0 ? cashPosition / netBurn : 99;

  const currentRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 0;
  const debtRatio = totalAssets > 0 ? totalLiabilities / totalAssets : 0;
  const profitMargin = totalRevenue > 0 ? netIncome / totalRevenue : 0;
  const receivablesRisk = cashPosition > 0 ? netReceivables / cashPosition : 0;

  const liquidityComponent = currentLiabilities > 0 ? Math.min(100, (currentRatio / 3) * 100) : 50;
  const profitComponent = totalRevenue > 0
    ? (profitMargin > 0 ? Math.min(100, profitMargin * 500) : Math.max(0, 50 + profitMargin * 200))
    : 50;
  const debtComponent = totalAssets > 0 ? Math.max(0, (1 - debtRatio) * 100) : 50;
  const assetComponent = totalAssets > 0 ? Math.min(100, (currentAssets / totalAssets) * 100) : 50;
  const receivablesComponent = cashPosition > 0 ? Math.max(0, 100 - receivablesRisk * 200) : 80;
  const runwayComponent = Math.min(100, (safeRunwayMonths / 18) * 100);

  const financialHealthScore = Math.round(
    liquidityComponent * 0.25 + profitComponent * 0.20 + debtComponent * 0.20 +
    assetComponent * 0.15 + receivablesComponent * 0.10 + runwayComponent * 0.10
  );
  const fsi = Math.round(
    liquidityComponent * 0.30 + profitComponent * 0.25 + debtComponent * 0.25 +
    assetComponent * 0.10 + receivablesComponent * 0.05 + runwayComponent * 0.05
  );
  const liquidityScore = Math.round(Math.min(100, liquidityComponent));

  let riskScore: number;
  if (safeRunwayMonths >= 18) riskScore = 15;
  else if (safeRunwayMonths >= 12) riskScore = 30;
  else if (safeRunwayMonths >= 6) riskScore = 55;
  else if (safeRunwayMonths >= 3) riskScore = 75;
  else riskScore = 92;

  const riskLabel = riskScore < 30 ? "Low" : riskScore < 55 ? "Medium" : riskScore < 75 ? "High" : "Critical";
  const riskColor = riskScore < 30 ? "text-emerald-600 bg-emerald-50 border-emerald-200"
    : riskScore < 55 ? "text-amber-600 bg-amber-50 border-amber-200"
    : riskScore < 75 ? "text-orange-600 bg-orange-50 border-orange-200"
    : "text-[#DC2626] bg-red-50 border-red-200";

  return { safeRunwayMonths, financialHealthScore, fsi, liquidityScore, riskScore, riskLabel, riskColor, netBurn, adjustedRevenue };
}

function NumberInput({ label, value, onChange, prefix = "$", helper, sublabel }: {
  label: string; value: number; onChange: (v: number) => void;
  prefix?: string; helper?: string; sublabel?: string;
}) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-gray-700 mb-2">{label}</label>
      <div className="relative">
        {prefix && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-medium text-gray-400">{prefix}</span>}
        <input
          type="number"
          className="w-full border border-gray-200 rounded-lg pl-8 pr-4 py-3 text-[15px] font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-colors"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
      </div>
      {sublabel && <p className="text-[11px] text-gray-400 mt-1.5">{sublabel}</p>}
      {helper && <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">{helper}</p>}
    </div>
  );
}

export default function FinancialInput() {
  const { data: profile, isLoading } = useGetFinancialProfile({ query: { queryKey: getGetFinancialProfileQueryKey() } });
  const mutation = useUpdateFinancialProfile();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<FormState>({
    totalRevenue: 120000,
    totalOperatingExpenses: 180000,
    netIncome: -68000,
    cashPosition: 850000,
    changeInCash: -15000,
    netReceivables: 85000,
    totalAssets: 1100000,
    totalLiabilities: 380000,
    currentAssets: 950000,
    currentLiabilities: 250000,
    longTermDebt: 130000,
    revenueConfidence: 75,
    plannedExpenses: 45000,
  });

  useEffect(() => {
    if (profile) {
      setForm({
        totalRevenue: profile.totalRevenue || profile.expectedRevenue,
        totalOperatingExpenses: profile.totalOperatingExpenses || profile.monthlyExpenses,
        netIncome: profile.netIncome,
        cashPosition: profile.cashPosition,
        changeInCash: profile.changeInCash,
        netReceivables: profile.netReceivables,
        totalAssets: profile.totalAssets,
        totalLiabilities: profile.totalLiabilities,
        currentAssets: profile.currentAssets,
        currentLiabilities: profile.currentLiabilities,
        longTermDebt: profile.longTermDebt,
        revenueConfidence: profile.revenueConfidence,
        plannedExpenses: profile.plannedExpenses,
      });
    }
  }, [profile]);

  const preview = computePreview(form);
  const operatingIncome = form.totalRevenue - form.totalOperatingExpenses;

  const setField = (key: keyof FormState, value: number) => setForm((f) => ({ ...f, [key]: value }));

  async function handleSubmit() {
    await mutation.mutateAsync({
      data: {
        cashPosition: form.cashPosition,
        changeInCash: form.changeInCash,
        netReceivables: form.netReceivables,
        expectedRevenue: form.totalRevenue,
        totalRevenue: form.totalRevenue,
        totalOperatingExpenses: form.totalOperatingExpenses,
        operatingIncome,
        netIncome: form.netIncome,
        monthlyExpenses: form.totalOperatingExpenses,
        totalAssets: form.totalAssets,
        totalLiabilities: form.totalLiabilities,
        currentAssets: form.currentAssets,
        currentLiabilities: form.currentLiabilities,
        longTermDebt: form.longTermDebt,
        revenueConfidence: form.revenueConfidence,
        plannedExpenses: form.plannedExpenses,
      }
    });
    queryClient.invalidateQueries({ queryKey: getGetFinancialProfileQueryKey() });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const fhsTextColor = preview.financialHealthScore >= 70 ? "text-emerald-600"
    : preview.financialHealthScore >= 45 ? "text-amber-600"
    : "text-[#DC2626]";
  const fhsBarColor = preview.financialHealthScore >= 70 ? "bg-emerald-400"
    : preview.financialHealthScore >= 45 ? "bg-amber-400"
    : "bg-[#DC2626]";

  return (
    <AppLayout>
      <div className="bg-white border-b border-gray-100 px-7 h-[56px] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-[15px] font-semibold text-gray-900">Financial Input</h1>
          <p className="text-[11px] text-gray-400">Enter your financial data for comprehensive health analysis</p>
        </div>
        {saved && (
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
            <Check className="w-3.5 h-3.5" />
            Saved successfully
          </div>
        )}
      </div>

      <div className="px-7 py-6 max-w-5xl">
        <div className="grid grid-cols-3 gap-6">
          {/* Left: Form */}
          <div className="col-span-2">
            {/* Step indicator */}
            <div className="flex items-center gap-0 mb-6 bg-white border border-gray-100 rounded-xl p-1">
              {STEPS.map((s, i) => {
                const done = i < step;
                const active = i === step;
                return (
                  <button
                    key={s.key}
                    onClick={() => setStep(i)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] font-medium transition-all ${
                      active ? "bg-[#DC2626] text-white shadow-sm"
                        : done ? "text-[#DC2626] hover:bg-red-50"
                        : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" /> : <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold border-current">{i + 1}</span>}
                    <span className="hidden sm:inline">{s.short}</span>
                  </button>
                );
              })}
            </div>

            {isLoading ? (
              <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
                <Skeleton className="h-5 w-40" /><Skeleton className="h-12 w-full" /><Skeleton className="h-4 w-48" />
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="mb-5">
                  <h2 className="text-[16px] font-semibold text-gray-900">{STEPS[step].label}</h2>
                  <div className="text-[11px] text-gray-400 mt-0.5">Step {step + 1} of {STEPS.length}</div>
                </div>

                {/* Step 0: Revenue & Profitability */}
                {step === 0 && (
                  <div className="space-y-5">
                    <p className="text-[13px] text-gray-500 leading-relaxed">Monthly revenue and cost data used to calculate operating income, profit margin, and financial health.</p>
                    <NumberInput
                      label="Total Revenue"
                      value={form.totalRevenue}
                      onChange={(v) => setField("totalRevenue", v)}
                      sublabel={`Formatted: ${fmt(form.totalRevenue)}/mo`}
                    />
                    <NumberInput
                      label="Total Operating Expenses"
                      value={form.totalOperatingExpenses}
                      onChange={(v) => setField("totalOperatingExpenses", v)}
                      sublabel={`Formatted: ${fmt(form.totalOperatingExpenses)}/mo`}
                    />
                    <div className="bg-gray-50 border border-gray-100 rounded-lg px-4 py-3">
                      <div className="flex justify-between text-[12px]">
                        <span className="text-gray-500">Operating Income (computed)</span>
                        <span className={`font-semibold ${operatingIncome >= 0 ? "text-emerald-600" : "text-[#DC2626]"}`}>
                          {operatingIncome >= 0 ? "+" : ""}{fmt(operatingIncome)}/mo
                        </span>
                      </div>
                    </div>
                    <NumberInput
                      label="Net Income (after tax & interest)"
                      value={form.netIncome}
                      onChange={(v) => setField("netIncome", v)}
                      sublabel={`Formatted: ${fmt(form.netIncome)}/mo`}
                      helper="Net income after all deductions — used to calculate profit margin."
                    />
                  </div>
                )}

                {/* Step 1: Liquidity Position */}
                {step === 1 && (
                  <div className="space-y-5">
                    <p className="text-[13px] text-gray-500 leading-relaxed">Your current liquidity position — cash on hand, cash flow changes, and outstanding receivables.</p>
                    <NumberInput
                      label="Cash Available"
                      value={form.cashPosition}
                      onChange={(v) => setField("cashPosition", v)}
                      sublabel={`Formatted: ${fmt(form.cashPosition)}`}
                      helper="Total liquid cash in bank accounts and money market funds. Exclude credit lines."
                    />
                    <NumberInput
                      label="Change in Cash (monthly)"
                      value={form.changeInCash}
                      onChange={(v) => setField("changeInCash", v)}
                      sublabel={`${form.changeInCash >= 0 ? "+" : ""}${fmt(form.changeInCash)} this month`}
                      helper="Net change in cash balance from last month. Negative means cash decreased."
                    />
                    <NumberInput
                      label="Net Receivables"
                      value={form.netReceivables}
                      onChange={(v) => setField("netReceivables", v)}
                      sublabel={`Formatted: ${fmt(form.netReceivables)}`}
                      helper="Outstanding invoices expected to be collected. High receivables relative to cash increases risk."
                    />
                  </div>
                )}

                {/* Step 2: Balance Sheet */}
                {step === 2 && (
                  <div className="space-y-5">
                    <p className="text-[13px] text-gray-500 leading-relaxed">Balance sheet data used to calculate current ratio, debt ratio, and asset stability metrics.</p>
                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput label="Total Assets" value={form.totalAssets} onChange={(v) => setField("totalAssets", v)} sublabel={fmt(form.totalAssets)} />
                      <NumberInput label="Total Liabilities" value={form.totalLiabilities} onChange={(v) => setField("totalLiabilities", v)} sublabel={fmt(form.totalLiabilities)} />
                      <NumberInput label="Current Assets" value={form.currentAssets} onChange={(v) => setField("currentAssets", v)} sublabel={fmt(form.currentAssets)} />
                      <NumberInput label="Current Liabilities" value={form.currentLiabilities} onChange={(v) => setField("currentLiabilities", v)} sublabel={fmt(form.currentLiabilities)} />
                    </div>
                    <NumberInput label="Long-Term Debt" value={form.longTermDebt} onChange={(v) => setField("longTermDebt", v)} sublabel={fmt(form.longTermDebt)} helper="Outstanding long-term debt obligations (bonds, loans, notes payable)." />
                    <div className="grid grid-cols-2 gap-3 bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-[12px]">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Current Ratio</span>
                        <span className={`font-semibold ${form.currentLiabilities > 0 && form.currentAssets / form.currentLiabilities >= 2 ? "text-emerald-600" : "text-amber-600"}`}>
                          {form.currentLiabilities > 0 ? (form.currentAssets / form.currentLiabilities).toFixed(2) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Debt Ratio</span>
                        <span className={`font-semibold ${form.totalAssets > 0 && form.totalLiabilities / form.totalAssets < 0.5 ? "text-emerald-600" : "text-amber-600"}`}>
                          {form.totalAssets > 0 ? ((form.totalLiabilities / form.totalAssets) * 100).toFixed(1) + "%" : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Planned & Confidence */}
                {step === 3 && (
                  <div className="space-y-5">
                    <p className="text-[13px] text-gray-500 leading-relaxed">Confidence in your revenue forecast and any additional planned spending — these drive the runway and risk calculations.</p>
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[12px] font-medium text-gray-700">Revenue confidence</label>
                        <span className="text-[22px] font-bold text-[#DC2626]">{form.revenueConfidence}%</span>
                      </div>
                      <input
                        type="range" min={0} max={100} value={form.revenueConfidence}
                        onChange={(e) => setField("revenueConfidence", parseInt(e.target.value))}
                        className="w-full accent-[#DC2626] h-1.5 rounded-full"
                      />
                      <div className="flex justify-between text-[11px] text-gray-400 mt-2">
                        <span>Very uncertain (0%)</span>
                        <span>Fully certain (100%)</span>
                      </div>
                      <div className="bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 mt-3">
                        <div className="flex justify-between text-[12px]">
                          <span className="text-gray-500">Adjusted monthly revenue</span>
                          <span className="font-semibold text-gray-900">{fmt(form.totalRevenue * form.revenueConfidence / 100)}/mo</span>
                        </div>
                      </div>
                    </div>
                    <NumberInput
                      label="Planned Additional Expenses"
                      value={form.plannedExpenses}
                      onChange={(v) => setField("plannedExpenses", v)}
                      sublabel="Spread over one month for runway calculation"
                      helper="One-time or incremental expenses this quarter not in your recurring monthly costs."
                    />
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-100">
                  <button
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    disabled={step === 0}
                    className="text-[13px] font-medium text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Previous
                  </button>
                  {step < STEPS.length - 1 ? (
                    <button
                      onClick={() => setStep((s) => s + 1)}
                      className="flex items-center gap-1.5 bg-[#DC2626] text-white text-[13px] font-medium px-4 py-2 rounded-lg hover:bg-[#B91C1C] transition-colors"
                    >
                      Next step <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={mutation.isPending}
                      className="flex items-center gap-1.5 bg-[#DC2626] text-white text-[13px] font-medium px-4 py-2 rounded-lg hover:bg-[#B91C1C] disabled:opacity-50 transition-colors"
                    >
                      {mutation.isPending ? "Saving..." : saved ? <><Check className="w-3.5 h-3.5" /> Saved</> : "Save & Analyze"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {saved && (
              <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[13px] text-emerald-700 font-medium">
                  <Check className="w-4 h-4" />
                  Financial data saved. Dashboard and Health Center updated.
                </div>
                <Link href="/dashboard" className="text-[12px] font-medium text-emerald-700 hover:underline flex items-center gap-1">
                  View dashboard <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Right: Live preview */}
          <div className="space-y-4">
            {/* Financial Health Score */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">Live Preview</div>

              {/* FHS Gauge */}
              <div className="text-center mb-4 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-center mb-2">
                  <svg viewBox="0 0 140 90" className="w-[150px]" fill="none">
                    <path d="M15 80 A55 55 0 0 1 125 80" stroke="#F3F4F6" strokeWidth="12" strokeLinecap="round" />
                    <path
                      d="M15 80 A55 55 0 0 1 125 80"
                      stroke={preview.financialHealthScore >= 70 ? "#10b981" : preview.financialHealthScore >= 45 ? "#f59e0b" : "#DC2626"}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${(preview.financialHealthScore / 100) * 173} 173`}
                      style={{ transition: "stroke-dasharray 0.4s ease" }}
                    />
                    <text x="70" y="72" textAnchor="middle" fontSize="26" fontWeight="700" fill="#111827">{preview.financialHealthScore}</text>
                    <text x="70" y="84" textAnchor="middle" fontSize="9" fill="#9CA3AF">Health Score</text>
                  </svg>
                </div>
              </div>

              {/* Secondary scores */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="text-[10px] text-gray-400 mb-1">Liquidity Score</div>
                  <div className={`text-[18px] font-semibold ${preview.liquidityScore >= 70 ? "text-emerald-600" : preview.liquidityScore >= 45 ? "text-amber-600" : "text-[#DC2626]"}`}>{preview.liquidityScore}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="text-[10px] text-gray-400 mb-1">FSI</div>
                  <div className={`text-[18px] font-semibold ${preview.fsi >= 70 ? "text-emerald-600" : preview.fsi >= 45 ? "text-amber-600" : "text-[#DC2626]"}`}>{preview.fsi}</div>
                </div>
              </div>

              {/* Key metrics */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-gray-500">Safe Runway</span>
                  <span className="font-semibold text-gray-900">
                    {preview.safeRunwayMonths > 50 ? "50+" : preview.safeRunwayMonths.toFixed(1)} mo
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-gray-500">Net Burn/mo</span>
                  <span className={`font-semibold ${preview.netBurn > 0 ? "text-[#DC2626]" : "text-emerald-600"}`}>
                    {preview.netBurn > 0 ? fmt(preview.netBurn) : "Profitable"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-gray-500">Adj. Revenue/mo</span>
                  <span className="font-semibold text-gray-900">{fmt(preview.adjustedRevenue)}</span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-gray-500">Risk Classification</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${preview.riskColor}`}>
                    {preview.riskLabel !== "Low" && <AlertTriangle className="w-2.5 h-2.5 inline mr-0.5" />}
                    {preview.riskLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Score breakdown */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">Score Drivers</div>
              <div className="space-y-3">
                {[
                  { label: "Liquidity", value: preview.liquidityScore },
                  { label: "Runway", value: Math.round(Math.min(100, (preview.safeRunwayMonths / 18) * 100)) },
                  { label: "Profitability", value: Math.round(Math.max(0, Math.min(100, (form.netIncome / Math.max(1, form.totalRevenue)) * 500))) },
                  { label: "Debt Safety", value: Math.round(Math.max(0, form.totalAssets > 0 ? (1 - form.totalLiabilities / form.totalAssets) * 100 : 50)) },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-gray-500">{label}</span>
                      <span className={`font-semibold ${value >= 70 ? "text-emerald-600" : value >= 40 ? "text-amber-600" : "text-[#DC2626]"}`}>{value}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${value >= 70 ? "bg-emerald-400" : value >= 40 ? "bg-amber-400" : "bg-[#DC2626]"}`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
