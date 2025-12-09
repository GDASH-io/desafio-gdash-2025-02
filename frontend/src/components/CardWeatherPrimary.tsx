import type { WeatherResponse } from "../api/types";
import {
    getWeatherCondition,
    getWeatherIcon,
    getWeatherDescription
} from "../api/weatherCondition";

interface Props {
    data: WeatherResponse;
}

export function CardWeatherPrimary({ data }: Props) {
    const c = data;

    const currentRainProbability = c.hourly?.precipitation_probability?.[
        c.hourly.precipitation_probability.length - 1
    ] || null;

    const currentCloudCover = c.hourly?.cloud_cover_high?.[
        c.hourly.cloud_cover_high.length - 1
    ] || null;

    const weatherCondition = getWeatherCondition(
        currentRainProbability,
        currentCloudCover,
        c.current.rain
    );

    const weatherIcon = getWeatherIcon(weatherCondition);
    const weatherDescription = getWeatherDescription(weatherCondition);

    return (
        <div className="w-full rounded-3xl overflow-hidden shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 text-gray-900 dark:text-gray-200 border border-gray-200 dark:border-gray-700">

            <div className="flex justify-between items-center bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="text-2xl">📍</div>
                    <div>
                        <h1 className="font-bold text-lg leading-tight">
                            Ferraz de Vasconcelos, SP
                        </h1>
                        <p className="text-xs opacity-90 mt-1">
                            Dados em tempo real
                        </p>
                    </div>
                </div>
                <div className="text-right">
                    <span className="text-sm opacity-90 block">
                        {new Date(c.current.time).toLocaleDateString('pt-BR', { 
                            weekday: 'short',
                            day: '2-digit',
                            month: 'short' 
                        })}
                    </span>
                    <span className="text-sm font-medium">
                        {new Date(c.current.time).toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                        })}
                    </span>
                </div>
            </div>

            <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-end gap-4">
                        <div>
                            <span className="text-5xl font-bold text-gray-800 dark:text-white">
                                {Math.round(c.current.temperature_2m)}°
                            </span>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Temperatura atual
                            </p>
                        </div>
                        
                        <div className="flex flex-col items-center">
                            <div className="text-5xl mb-2" title={`${weatherDescription} | Chuva: ${currentRainProbability}% | Nuvens: ${currentCloudCover}%`}>
                                {weatherIcon}
                            </div>
                            <p className="text-lg font-semibold text-gray-800 dark:text-white">
                                {weatherDescription}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 min-w-[140px] border border-gray-200 dark:border-gray-700">
                        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Hoje</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-700 dark:text-gray-300">Máx</span>
                                <span className="text-xl font-bold text-red-500 dark:text-red-400">
                                    {Math.round(c.daily.temperature_2m_max[0])}°
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-700 dark:text-gray-300">Mín</span>
                                <span className="text-xl font-bold text-blue-500 dark:text-blue-400">
                                    {Math.round(c.daily.temperature_2m_min[0])}°
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="text-xl">🌡️</div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Sensação</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-800 dark:text-white">
                            {c.current.apparent_temperature}°
                        </p>
                    </div>

                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="text-xl">💧</div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Umidade</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-800 dark:text-white">
                            {c.current.relative_humidity_2m}%
                        </p>
                    </div>

                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="text-xl">💨</div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Vento</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-800 dark:text-white">
                            {c.current.wind_speed_10m} km/h
                        </p>
                    </div>

                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="text-xl">🌧️</div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Chuva</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-800 dark:text-white">
                            {c.current.rain} mm
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                                <div className="text-lg">☔</div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                    Probabilidade de chuva
                                </span>
                            </div>
                            <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                {currentRainProbability || 0}%
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                            <div 
                                className="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full transition-all duration-500"
                                style={{ width: `${currentRainProbability || 0}%` }}
                            ></div>
                        </div>
                    </div>

                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                                <div className="text-lg">☁️</div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                    Cobertura de nuvens
                                </span>
                            </div>
                            <span className="text-xl font-bold text-gray-700 dark:text-gray-300">
                                {currentCloudCover || 0}%
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                            <div 
                                className="bg-gradient-to-r from-gray-400 to-gray-600 h-3 rounded-full transition-all duration-500"
                                style={{ width: `${currentCloudCover || 0}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <div className="text-sm">🔄</div>
                        <span>Atualizado:</span>
                        <span className="font-medium">
                            {new Date(c.current.time).toLocaleTimeString('pt-BR', { 
                                hour: '2-digit', 
                                minute: '2-digit',
                                second: '2-digit'
                            })}
                        </span>
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 px-2 py-1 rounded-full">
                            Dados climáticos em tempo real
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}