import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BrainCircuit } from "lucide-react";
import type { InsightData } from "../lib/types";

interface AIInsightCardProps {
  insight: InsightData | null;
  loading: boolean;
}

export function AIInsightCard({ insight, loading }: AIInsightCardProps) {
  return (
    <Card className="bg-linear-to-br from-indigo-50 to-white border-indigo-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-700">
          <BrainCircuit className="h-5 w-5" /> Análise IA
        </CardTitle>
        <CardDescription>
          {insight ? `Fonte: ${insight.source}` : "Carregando inteligência..."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading || !insight ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[80%]" />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm text-indigo-900">Resumo</h4>
              <p className="text-sm text-slate-600">
                {insight.ai_response.resumo}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-indigo-900">
                Recomendação
              </h4>
              <p className="text-sm text-slate-600">
                {insight.ai_response.recomendacao}
              </p>
            </div>
            {insight.ai_response.alerta && (
              <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm font-bold border border-red-200">
                {insight.ai_response.alerta}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
