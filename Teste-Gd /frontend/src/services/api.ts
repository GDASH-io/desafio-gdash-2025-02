import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface WeatherLog {
    _id: string;
    temperature: number;
    rain: number;
    windSpeed?: number;
    apparentTemperature?: number;
    source: string;
    createdAt: string;
    updatedAt: string;
}

export interface Insights {
    averageTemperature: number;
    totalRain: number;
    totalLogs: number;
    analysis: string;
    recommendation: string;
}

export const weatherApi = {
    getLogs: async (): Promise<WeatherLog[]> => {
        const response = await axios.get(`${API_BASE_URL}/api/weather/logs`);
        return response.data;
    },

    getInsights: async (): Promise<Insights> => {
        const response = await axios.get(`${API_BASE_URL}/api/weather/insights`);
        return response.data;
    },

    exportCsv: () => {
        window.open(`${API_BASE_URL}/api/weather/export.csv`, '_blank');
    },

    exportXlsx: () => {
        window.open(`${API_BASE_URL}/api/weather/export.xlsx`, '_blank');
    },
};
