type WeatherCondition = 'sunny' | 'partly-cloudy' | 'cloudy' | 'rainy' | 'stormy';

function getWeatherCondition(
    rainProbability: number | null | undefined,
    cloudCover: number | null | undefined,
    currentRain: number | null | undefined
): WeatherCondition {
    if (currentRain && currentRain > 0.5) {
        return 'rainy';
    }

    if (rainProbability && rainProbability > 70) {
        return 'rainy';
    }

    if (rainProbability && rainProbability > 30) {
        if (cloudCover && cloudCover > 70) {
            return 'stormy';
        }
        return 'rainy';
    }

    if (cloudCover && cloudCover > 80) {
        return 'cloudy';
    }

    if (cloudCover && cloudCover > 30) {
        return 'partly-cloudy';
    }

    return 'sunny';
}

function getWeatherIcon(condition: WeatherCondition, hour?: number): string {
    const isNight = hour && (hour >= 18 || hour < 6);

    const icons = {
        'sunny': isNight ? '🌙' : '☀️',
        'partly-cloudy': isNight ? '☁️🌙' : '⛅',
        'cloudy': '☁️',
        'rainy': '🌧️',
        'stormy': '⛈️'
    };
    return icons[condition];
}

function getWeatherDescription(condition: WeatherCondition): string {
    const descriptions = {
        'sunny': 'Ensolarado',
        'partly-cloudy': 'Parcialmente Nublado',
        'cloudy': 'Nublado',
        'rainy': 'Chuvoso',
        'stormy': 'Tempestade'
    };
    return descriptions[condition];
}


export {
    getWeatherCondition,
    getWeatherIcon,
    getWeatherDescription
};