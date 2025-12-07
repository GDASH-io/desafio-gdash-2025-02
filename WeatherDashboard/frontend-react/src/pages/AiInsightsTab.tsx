import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type AiWeatherInsight = {
  overview: string;
  warnings: string[];
  recommendations: string[];
  ideas: string[];
};

interface AiInsightsTabProps {
  isDark: boolean;
  cardBg: string;
  inputBg: string;

  aiInsight: AiWeatherInsight | null;
  aiLoading: boolean;
  aiError: string | null;
  aiIdInput: string;

  setAiIdInput: (value: string) => void;
  fetchAiOverview: () => Promise<void>;
  fetchAiByLocation: () => Promise<void>;
  fetchAiByEntryId: () => Promise<void>;
}

export function AiInsightsTab({
  isDark,
  cardBg,
  inputBg,
  aiInsight,
  aiLoading,
  aiError,
  aiIdInput,
  setAiIdInput,
  fetchAiOverview,
  fetchAiByLocation,
  fetchAiByEntryId,
}: AiInsightsTabProps) {
  return (
    <Card
      className={`${cardBg} shadow-[0_0_40px_rgba(56,189,248,0.08)] rounded-3xl`}
    >
      <CardHeader className="border-b border-slate-800/40 pb-3">
        <CardTitle
          className={isDark ? 'text-slate-400' : 'text-slate-500'}
        >
          IA Insights
        </CardTitle>
        <CardDescription
          className={isDark ? 'text-slate-400' : 'text-slate-500'}
        >
          Geração de insights automáticos a partir dos registros de
          clima usando inteligência artificial.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <Button
            type="button"
            size="sm"
            disabled={aiLoading}
            onClick={fetchAiOverview}
            className="rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white"
          >
            Visão geral (todos)
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={aiLoading}
            onClick={fetchAiByLocation}
            className="rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 text-white"
          >
            Insights por localização
          </Button>

          <div className="flex flex-col gap-1">
            <div className="flex gap-2 items-center">
              <Button
                type="button"
                size="sm"
                disabled={aiLoading}
                onClick={fetchAiByEntryId}
                className="rounded-full bg-gradient-to-r from-purple-500 to-sky-500 text-white whitespace-nowrap"
              >
                Insights por ID
              </Button>
              <Input
                value={aiIdInput}
                onChange={e => setAiIdInput(e.target.value)}
                placeholder="Cole o ID aqui"
                className={`${inputBg} rounded-full max-w-xs`}
              />
            </div>
          </div>
        </div>

        <p
          className={
            isDark ? 'text-xs text-slate-400' : 'text-xs text-slate-600'
          }
        >
          Dica: na aba <strong>Tabela</strong>, clique em um registro
          para abrir os detalhes, copie o <strong>ID do registro</strong> e cole
          aqui para gerar insights específicos via IA.
        </p>

        {aiLoading && (
          <p
            className={
              isDark ? 'text-sm text-slate-300' : 'text-sm text-slate-700'
            }
          >
            Gerando insights com IA...
          </p>
        )}

        {aiError && (
          <p className="text-sm text-red-500 whitespace-pre-line">
            {aiError}
          </p>
        )}

        {aiInsight && (
          <div
            className={
              isDark
                ? 'mt-2 rounded-2xl border border-slate-800/60 bg-slate-950/40 p-4 text-sm text-slate-200 space-y-3'
                : 'mt-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 space-y-3'
            }
          >
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-1">
                Visão geral
              </h3>
              <p>{aiInsight.overview}</p>
            </div>

            {aiInsight.warnings?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide mb-1">
                  Alertas
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  {aiInsight.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiInsight.recommendations?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide mb-1">
                  Recomendações
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  {aiInsight.recommendations.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiInsight.ideas?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide mb-1">
                  Ideias de atividades
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  {aiInsight.ideas.map((i, idx) => (
                    <li key={idx}>{i}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!aiLoading && !aiInsight && !aiError && (
          <p
            className={
              isDark ? 'text-sm text-slate-400' : 'text-sm text-slate-600'
            }
          >
            Nenhum insight disponível. Tente ajustar os filtros ou
            gerar novos registros.
          </p>
        )}
      </CardContent>
    </Card>
  );
}