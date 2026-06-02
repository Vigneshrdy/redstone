import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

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

export interface AIPredictionEntry {
  id: number;
  timestamp: string;
  inputs: {
    cash: number;
    totalRevenue: number;
    totalOperatingExpenses: number;
    netIncome: number;
    currentAssets: number;
    currentLiabilities: number;
  };
  result: AIAnalysis;
}

async function fetchAIAnalysis(): Promise<AIAnalysis> {
  const res = await fetch("/api/ai/analyze", { credentials: "include" });
  if (!res.ok) throw new Error("AI analysis failed");
  return res.json();
}

async function postAIAnalysis(body: Record<string, number>): Promise<AIAnalysis> {
  const res = await fetch("/api/ai/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("AI analysis failed");
  return res.json();
}

async function fetchAIHistory(): Promise<AIPredictionEntry[]> {
  const res = await fetch("/api/ai/history", { credentials: "include" });
  if (!res.ok) return [];
  return res.json();
}

export const AI_ANALYZE_KEY = ["/api/ai/analyze"] as const;
export const AI_HISTORY_KEY = ["/api/ai/history"] as const;

export function useAIAnalysis() {
  return useQuery({ queryKey: AI_ANALYZE_KEY, queryFn: fetchAIAnalysis });
}

export function useRunAIAnalysis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postAIAnalysis,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: AI_ANALYZE_KEY });
      qc.invalidateQueries({ queryKey: AI_HISTORY_KEY });
    },
  });
}

export function useAIHistory() {
  return useQuery({ queryKey: AI_HISTORY_KEY, queryFn: fetchAIHistory });
}
