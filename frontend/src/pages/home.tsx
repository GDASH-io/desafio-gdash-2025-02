import { useWeather } from "../hooks/useWeather";
import { CardWeatherPrimary } from "../components/CardWeatherPrimary";

export function WeatherPage() {
  const { data, loading, error } = useWeather();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Carregando dados climáticos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Erro ao carregar dados</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-300"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="text-6xl mb-4">🌤️</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Nenhum dado disponível</h2>
          <p className="text-gray-600 dark:text-gray-300">Não foi possível carregar os dados climáticos no momento.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 w-full max-w-7xl">
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 dark:text-white mb-4">
          Previsão do Tempo Inteligente
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
          Dados climáticos precisos para <span className="font-semibold text-blue-600 dark:text-blue-400">Ferraz de Vasconcelos, SP</span>.
          Faça login para acessar insights avançados e previsões personalizadas.
        </p>

        <div className="inline-block bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl px-6 py-3 mb-8 border border-gray-200 dark:border-gray-700">
          <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            {new Date().toLocaleDateString('pt-BR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })} | {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">

        <div className="lg:col-span-2">
          <CardWeatherPrimary data={data} />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">💨</div>
                <h3 className="font-semibold text-gray-800 dark:text-white">Vento</h3>
              </div>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {Math.round(data.current.wind_speed_10m)} <span className="text-lg text-gray-600 dark:text-gray-400">km/h</span>
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Velocidade atual</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">💧</div>
                <h3 className="font-semibold text-gray-800 dark:text-white">Umidade</h3>
              </div>
              <p className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">
                {Math.round(data.current.relative_humidity_2m)}<span className="text-lg text-gray-600 dark:text-gray-400">%</span>
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Relativa do ar</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">🌡️</div>
                <h3 className="font-semibold text-gray-800 dark:text-white">Sensação</h3>
              </div>
              <p className="text-3xl font-bold text-orange-500 dark:text-orange-400">
                {Math.round(data.current.apparent_temperature)}<span className="text-lg text-gray-600 dark:text-gray-400">°C</span>
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Térmica real</p>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl p-8 text-white shadow-xl">
            <div className="text-5xl mb-4">🔒</div>
            <h3 className="text-2xl font-bold mb-2">Acesso Exclusivo</h3>
            <p className="mb-6 opacity-90">
              Faça login para desbloquear recursos avançados e insights personalizados sobre o clima.
            </p>
            <div className="space-y-4">
              <button className="w-full bg-gray-900 text-white font-bold py-3 px-4 rounded-full hover:bg-gray-800 transition duration-300">
                <span className="flex items-center justify-center">
                  <span className="mr-2">👤</span>
                  Entrar com Email
                </span>
              </button>
            </div>
            <p className="text-sm opacity-80 mt-6 text-center">
              Não tem conta? <a href="#" className="font-bold underline">Cadastre-se gratuitamente</a>
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-lg border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">🔮 Insights Exclusivos</h3>

            <div className="space-y-6">
              <div className="flex items-start">
                <div className="text-2xl mr-4 text-blue-500">📊</div>
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Análise Avançada</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Previsões de 3 dias com IA
                  </p>
                </div>
              </div>


              <div className="flex items-start">
                <div className="text-2xl mr-4 text-purple-500">📈</div>
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Histórico Completo</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Dados dos últimos 3 dias
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="text-2xl mr-4 text-orange-500">🎯</div>
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Recomendações</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Sugestões baseadas no clima
                  </p>
                </div>
              </div>
            </div>

            <button className="w-full mt-8 border-2 border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-semibold py-3 px-4 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/30 transition duration-300">
              Ver todos os recursos →
            </button>
          </div>

          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 text-white">
            <h3 className="text-xl font-bold mb-6">📊 Dados em Tempo Real</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="opacity-80">Atualizações por hora</span>
                <span className="font-bold">24/7</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="opacity-80">Precisão da previsão</span>
                <span className="font-bold text-green-400">92%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 pt-12">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Pronto para uma experiência completa?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de usuários que já utilizam nossos insights climáticos avançados para planejar melhor seus dias.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 font-bold py-3 px-8 rounded-full hover:bg-gray-100 transition duration-300 text-lg">
              Começar Agora Gratuitamente
            </button>
          </div>
        </div>
      </div>
    </div>

  );
}