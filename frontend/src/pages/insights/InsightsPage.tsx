import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { WeatherInsight } from '@/types';

function normalizeToInsights(payload: any): WeatherInsight[] {
  const out: WeatherInsight[] = [];

  const pushInsight = (base: any) => {
    if (!base) return;
    const id = base.id ?? base._id ?? (base.metadata && base.metadata.id) ?? `${Date.now()}-${Math.random()}`;
    const title =
      base.title ??
      base.summary_text?.slice?.(0, 60) ??
      base.summary_text_ia?.slice?.(0, 60) ??
      base.type ??
      'Insight';
    const type = base.type ?? base.alert ?? base.ai?.trend ?? 'general';
    const createdAt = base.createdAt ?? base.created_at ?? base.ai?.created_at ?? new Date().toISOString();

    const summary_text = base.summary_text ?? base.ai?.summary_text ?? base.insights?.ai?.summary_text ?? '';
    const summary_text_ia =
      base.summary_text_ia ?? base.ai?.summary_text_ia ?? base.insights?.ai?.summary_text_ia ?? '';

    const content =
      base.content ??
      summary_text ??
      summary_text_ia ??
      base.raw_model_output ??
      base.ai?.raw_model_output ??
      '';

    out.push({
      id,
      _id: base._id,
      title,
      content,
      type,
      metadata: base.metadata ?? {},
      createdAt,
      summary_text,
      summary_text_ia,
    } as WeatherInsight);
  };

  if (Array.isArray(payload)) {
    payload.forEach((it) => {
      if (it?.insights) {
        const ins = it.insights ?? {};
        const ai = ins.ai ?? {};
        pushInsight({
          id: ai.id ?? ins.id,
          _id: it._id ?? it.id,
          title: ai.summary_text ? String(ai.summary_text).split('.').slice(0, 1).join('') : ins.alert ?? 'Weather insight',
          content: ai.summary_text ?? ai.summary_text_ia ?? ins.raw_model_output,
          type: ins.alert ?? ai.trend ?? 'auto-generated',
          createdAt: ai.created_at ?? ins.createdAt ?? it.createdAt,
          summary_text: ai.summary_text,
          summary_text_ia: ai.summary_text_ia,
          metadata: { fromLogId: it._id ?? it.id, lat: it.lat, lon: it.lon, location: it.location },
        });
      } else {
        pushInsight(it);
      }
    });
    return out;
  }

  if (payload && Array.isArray(payload.data)) {
    payload.data.forEach((item: any) => {
      if (item?.insights) {
        const ins = item.insights ?? {};
        const ai = ins.ai ?? {};
        pushInsight({
          id: ai.id ?? ins.id,
          _id: item._id ?? item.id,
          title: ai.summary_text ? String(ai.summary_text).split('.').slice(0, 1).join('') : ins.alert ?? 'Weather insight',
          content: ai.summary_text ?? ai.summary_text_ia ?? ins.raw_model_output,
          type: ins.alert ?? ai.trend ?? 'auto-generated',
          createdAt: ai.created_at ?? ins.createdAt ?? item.createdAt,
          summary_text: ai.summary_text,
          summary_text_ia: ai.summary_text_ia,
          metadata: { fromLogId: item._id ?? item.id, lat: item.lat, lon: item.lon, location: item.location },
        });
      } else {
        pushInsight(item);
      }
    });
    return out;
  }

  if (payload && payload.insights) {
    const ins = payload.insights ?? {};
    const ai = ins.ai ?? {};
    pushInsight({
      id: ai.id ?? ins.id,
      _id: payload._id ?? payload.id,
      title: ai.summary_text ? String(ai.summary_text).split('.').slice(0, 1).join('') : ins.alert ?? 'Weather insight',
      content: ai.summary_text ?? ai.summary_text_ia ?? ins.raw_model_output,
      type: ins.alert ?? ai.trend ?? 'auto-generated',
      createdAt: ai.created_at ?? ins.createdAt ?? payload.createdAt,
      summary_text: ai.summary_text,
      summary_text_ia: ai.summary_text_ia,
      metadata: { fromLogId: payload._id ?? payload.id, lat: payload.lat, lon: payload.lon, location: payload.location },
    });
    return out;
  }

  if (payload && (payload.summary_text || payload.summary_text_ia || payload.content)) {
    pushInsight(payload);
    return out;
  }

  return out;
}

export function InsightsPage() {
  const [insights, setInsights] = useState<WeatherInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInsights = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/api/weather/insights');
      const normalized = normalizeToInsights(response.data);
      setInsights(normalized);
    } catch (error: any) {
      console.error('Failed to fetch insights:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch insights',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Weather Insights</h1>
        <p className="text-muted-foreground">
          AI-generated insights from weather data — abaixo mostramos <strong>ambos</strong> os resumos:
          <ul className="mt-2 ml-4 list-disc">
            <li><strong>Resumo (programático)</strong>: gerado por regras e lógica de programação / engenharia de dados.</li>
            <li><strong>Resumo (LLM)</strong>: gerado por um modelo LLM local <code>google/flan-t5-large</code>.</li>
          </ul>
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <p className="text-muted-foreground">Loading insights...</p>
        </div>
      ) : insights.length === 0 ? (
        <Card>
          <CardContent className="flex h-64 items-center justify-center">
            <div className="text-center">
              <Lightbulb className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">No insights available yet</p>
              <p className="text-sm text-muted-foreground">Generate your first insight from the Dashboard</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {insights.map((insight) => (
            <Card key={insight.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-primary" />
                      {insight.title}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {new Date(insight.createdAt).toLocaleString()}
                      {insight.metadata?.fromLogId ? ` — origem: ${insight.metadata.fromLogId}` : ''}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">{insight.type}</Badge>
                </div>
              </CardHeader>

              <CardContent>
                <div className="mb-3">
                  <h4 className="text-sm font-medium">Resumo (programático)</h4>
                  <p className="text-sm leading-relaxed">
                    {insight.summary_text || (insight.content ? insight.content : '— sem resumo programático —')}
                  </p>
                </div>

                <div className="mb-3">
                  <h4 className="text-sm font-medium">Resumo (LLM: google/flan-t5-large)</h4>
                  <p className="text-sm leading-relaxed">
                    {insight.summary_text_ia || '— sem resumo do LLM —'}
                  </p>
                </div>

                <div className="mt-2">
                  <p className="text-xs text-muted-foreground">
                    Observação: o resumo marcado como <strong>LLM</strong> foi gerado por um modelo de linguagem local
                    (<code>google/flan-t5-large</code>). O outro resumo foi gerado por regras, agregações e templates
                    implementados na aplicação (lógica de programação + engenharia de dados). Mostrar ambos ajuda a
                    demonstrar que modelos LLM são apenas uma peça — por trás deles há coleta de dados, tratamento,
                    regras e engenharia que transformam sinais brutos em informações.
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
