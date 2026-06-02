import { useQuery } from "@tanstack/react-query";

export interface AIAnalysis {
  financial_summary: {
    runway_months: number;
    cash_health_score: number;
    stress_probability: number;
    risk_level: string;
  };
  financial_ratios: {
    liquidity_ratio: number;
    debt_ratio: number;
    profit_margin: number;
  };
  top_risk_factors: string[];
}

async function fetchAIAnalysis(): Promise<AIAnalysis> {
  const res = await fetch("/api/ai/analyze", { credentials: "include" });
  if (!res.ok) throw new Error("AI analysis failed");
  return res.json();
}

export function useAIAnalysis() {
  return useQuery({ queryKey: ["/api/ai/analyze"], queryFn: fetchAIAnalysis });
}
