import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getInsightHistory,
  clearInsightHistory,
} from "@/services/insights.storage.service";
import {
  Clock,
  MapPin,
  Trash2,
  AlertTriangle,
  Info,
  RefreshCw,
} from "lucide-react";

export default function InsightsHistory() {
  const [history, setHistory] = useState<StoredInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState<StoredInsight | null>(
    null
  );

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getInsightHistory();
      setHistory(data);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleClearHistory = async () => {
    if (window.confirm("Tem certeza que deseja limpar todo o histórico?")) {
      const success = await clearInsightHistory();
      if (success) {
        setHistory([]);
        setSelectedInsight(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Histórico de Insights
            </h1>
            <p className="text-gray-600 mt-2">
              Visualize todos os insights de IA gerados
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadHistory}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar
            </button>
            <button
              onClick={handleClearHistory}
              disabled={history.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              Limpar Histórico
            </button>
          </div>
        </div>

        {/* Lista de Insights */}
        {history.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-12 text-center">
              <Info className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Nenhum insight no histórico
              </h3>
              <p className="text-gray-500">
                Os insights gerados aparecerão aqui automaticamente
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lista lateral */}
            <div className="lg:col-span-1 space-y-3">
              {history.map((insight) => (
                <Card
                  key={insight.id}
                  className={`cursor-pointer transition-all shadow-md hover:shadow-lg ${
                    selectedInsight?.id === insight.id
                      ? "ring-2 ring-blue-500 bg-blue-50"
                      : "hover:bg-gray-50"
                  }`}
                  onClick={() => setSelectedInsight(insight)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-500" />
                        <span className="font-semibold text-gray-800 capitalize">
                          {insight.city}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {insight.alerts && insight.alerts.length > 0 && (
                          <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">
                            {insight.alerts.length}
                          </span>
                        )}
                        {insight.classics && insight.classics.length > 0 && (
                          <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                            {insight.classics.length}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {new Date(insight.timestamp).toLocaleString("pt-BR")}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Detalhes do insight selecionado */}
            <div className="lg:col-span-2">
              {selectedInsight ? (
                <div className="space-y-4">
                  <Card className="shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-blue-500" />
                          <span className="capitalize">
                            {selectedInsight.city}
                          </span>
                        </div>
                        <span className="text-sm font-normal text-gray-600">
                          {new Date(selectedInsight.timestamp).toLocaleString(
                            "pt-BR"
                          )}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      {selectedInsight.rawContent && (
                        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-semibold text-gray-700 mb-2">
                            Conteúdo Completo da IA:
                          </h4>
                          <p className="text-sm text-gray-600 whitespace-pre-line">
                            {selectedInsight.rawContent}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Alertas */}
                  {selectedInsight.alerts &&
                    selectedInsight.alerts.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-red-500" />
                          Alertas
                        </h3>
                        {selectedInsight.alerts.map((alert, idx) => (
                          <Card
                            key={idx}
                            className="border-l-4 border-l-red-500 shadow-md"
                          >
                            <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                              <CardTitle className="text-red-700 text-lg">
                                {alert.title}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <p className="text-gray-700">
                                {alert.description}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                  {/* Informações Clássicas */}
                  {selectedInsight.classics &&
                    selectedInsight.classics.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                          <Info className="w-5 h-5 text-blue-500" />
                          Informações
                        </h3>
                        {selectedInsight.classics.map((classic, idx) => (
                          <Card
                            key={idx}
                            className="border-l-4 border-l-blue-500 shadow-md"
                          >
                            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                              <CardTitle className="text-blue-700 text-lg">
                                {classic.title}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <p className="text-gray-700">
                                {classic.description}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                </div>
              ) : (
                <Card className="shadow-lg">
                  <CardContent className="p-12 text-center">
                    <Info className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">
                      Selecione um insight na lista para ver os detalhes
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
