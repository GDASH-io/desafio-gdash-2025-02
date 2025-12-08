import { useEffect, useState, useCallback } from "react";
import type { InsightResponse } from "@/types/insights";
import { fetchInsight } from "@/service/insights.service";

export function useInsights({ intervalMs = 5 * 60 * 1000 } = {}) {
  const [insight, setInsight] = useState<InsightResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchInsight();
      setInsight(data);
    } catch (err: any) {
      console.error("Erro ao carregar insight:", err);
      setError(err?.message ?? "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    if (!intervalMs) return;
    const id = setInterval(() => void load(), intervalMs);
    return () => clearInterval(id);
  }, [load, intervalMs]);

  return { insight, loading, error, refresh: load };
}
