import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { getWeatherLogs, buscarDashboard } from "../../services/Api";
import type WeatherLogDto from "../../model/WeatherLogDto";
import { InsightCard } from "../../components/insights/InsightCard";
import { gerarInsightsGemini } from "../../services/OpenIA";
import { Loader2 } from "lucide-react"; // spinner que já usamos

export default function Insights() {
  const { usuario } = useContext(AuthContext);
  const [logs, setLogs] = useState<WeatherLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [iaInsight, setIaInsight] = useState<string>("");

  useEffect(() => {
    if (!usuario?.token) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        const dataLogs = await getWeatherLogs(usuario.token);
        setLogs(dataLogs);

        const dashboard = await buscarDashboard(usuario.token);

        const prompt = `
          Me dê a previsão de clima para a semana em ${dashboard.lastWeather?.city}, incluindo:
          - Temperaturas máxima e mínima
          - Umidade média
          - Condições climáticas
          Use emojis simples 🌤️🌧️🌡️ para ilustrar o clima.
          Resuma em 3-5 linhas.
        `;

        const resultadoIA = await gerarInsightsGemini(prompt);
        setIaInsight(resultadoIA);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, [usuario?.token]);

  const averageTemperature =
    logs.length ? (logs.reduce((sum, l) => sum + l.temperature, 0) / logs.length).toFixed(2) : 0;
  const averageHumidity =
    logs.length ? (logs.reduce((sum, l) => sum + l.humidity, 0) / logs.length).toFixed(2) : 0;
  const totalRecords = logs.length;

  return (
    <div className="flex flex-col min-h-screen">
 
     
      {/* Conteúdo principal com scroll */}
      <main className="flex-grow p-6 overflow-auto bg-[#1E293B]">
        <h1 className="text-2xl text-white font-bold mb-6">Insights de IA</h1>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-full text-white">
            <Loader2 className="animate-spin w-10 h-10 mb-2" />
            <span>Carregando insights...</span>
          </div>
        ) : (
          <>
            {/* Cards do backend */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <InsightCard title="Temperatura Média" value={`${averageTemperature}°C`} />
              <InsightCard title="Umidade Média" value={`${averageHumidity}%`} />
              <InsightCard title="Total de Registros" value={totalRecords} />
            </div>

            {/* Insight gerado pela IA */}
            {iaInsight && (
              <div className="mt-6 p-4 bg-[#1E293B] rounded-xl border border-white/10 text-white whitespace-pre-line">
                <h2 className="text-xl font-semibold mb-2">Insight da IA</h2>
                <p>{iaInsight}</p>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer fixo */}
      
    </div>
  );
}
