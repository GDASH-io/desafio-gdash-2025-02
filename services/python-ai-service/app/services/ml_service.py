"""
ML Service for weather data analysis and predictions
"""
from typing import List, Dict, Optional
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from datetime import datetime, timedelta
import structlog

from app.services.data_service import DataService
from app.config import settings

logger = structlog.get_logger()

# Cache simples em memória (TTL de 30 minutos)
class SimpleCache:
    def __init__(self, ttl_seconds: int = 1800):  # 30 minutos = 1800 segundos
        self.cache = {}
        self.ttl_seconds = ttl_seconds
    
    def get(self, key: str) -> Optional[Dict]:
        if key in self.cache:
            cached_item = self.cache[key]
            if datetime.now() - cached_item['timestamp'] < timedelta(seconds=self.ttl_seconds):
                logger.debug("Cache hit", key=key)
                return cached_item['value']
            else:
                # Cache expired
                del self.cache[key]
                logger.debug("Cache expired", key=key)
        return None
    
    def set(self, key: str, value: Dict):
        self.cache[key] = {
            'value': value,
            'timestamp': datetime.now()
        }
        logger.debug("Cache set", key=key)
    
    def clear(self):
        self.cache.clear()
        logger.debug("Cache cleared")


class MLService:
    """Machine Learning service for weather analysis"""

    def __init__(self, data_service: DataService):
        self.data_service = data_service
        self.scaler = StandardScaler()
        self.cache = SimpleCache(ttl_seconds=1800)  # 30 minutos

    def prepare_dataframe(self, data: List[Dict]) -> pd.DataFrame:
        """Convert list of dicts to pandas DataFrame"""
        if not data:
            return pd.DataFrame()

        df = pd.DataFrame(data)
        if "timestamp" in df.columns:
            df["timestamp"] = pd.to_datetime(df["timestamp"])
            df = df.sort_values("timestamp")
        return df

    def calculate_trend(self, values: List[float]) -> Dict[str, float]:
        """Calculate trend (slope) of a time series"""
        if len(values) < 2:
            return {"slope": 0.0, "direction": "stable"}

        x = np.arange(len(values))
        y = np.array(values)
        slope = np.polyfit(x, y, 1)[0]

        if slope > 0.1:
            direction = "increasing"
        elif slope < -0.1:
            direction = "decreasing"
        else:
            direction = "stable"

        return {"slope": float(slope), "direction": direction}

    def detect_anomalies(self, values: List[float], threshold: float = 2.0) -> List[int]:
        """Detect anomalies using Z-score"""
        if len(values) < 3:
            return []

        mean = np.mean(values)
        std = np.std(values)

        if std == 0:
            return []

        z_scores = np.abs((values - mean) / std)
        anomalies = np.where(z_scores > threshold)[0].tolist()
        return anomalies

    def predict_temperature(
        self, temperature_data: List[float], hours_ahead: int = 24
    ) -> Optional[float]:
        """Predict temperature using linear regression"""
        if len(temperature_data) < settings.min_data_points:
            return None

        try:
            # Prepare data
            X = np.arange(len(temperature_data)).reshape(-1, 1)
            y = np.array(temperature_data)

            # Train model
            model = LinearRegression()
            model.fit(X, y)

            # Predict
            future_x = np.array([[len(temperature_data) + hours_ahead]])
            prediction = model.predict(future_x)[0]

            return float(prediction)
        except Exception as e:
            logger.error("Temperature prediction failed", error=str(e))
            return None

    def analyze_weather_patterns(self, df: pd.DataFrame) -> Dict:
        """Analyze weather patterns"""
        if df.empty:
            return {}

        insights = []
        warnings = []

        # Temperature analysis
        if "temperature_2m" in df.columns:
            temps = df["temperature_2m"].tolist()
            if temps:
                avg_temp = np.mean(temps)
                max_temp = np.max(temps)
                min_temp = np.min(temps)
                trend = self.calculate_trend(temps)

                if avg_temp > 30:
                    warnings.append({
                        "type": "warning",
                        "title": "Alta Temperatura Média",
                        "message": f"Temperatura média elevada: {avg_temp:.1f}°C. Condições ideais para geração solar.",
                    })
                elif avg_temp < 15:
                    warnings.append({
                        "type": "info",
                        "title": "Baixa Temperatura Média",
                        "message": f"Temperatura média baixa: {avg_temp:.1f}°C. Cuidado com possíveis geadas.",
                    })

                if trend["direction"] == "increasing":
                    insights.append({
                        "type": "info",
                        "title": "Tendência de Aumento de Temperatura",
                        "message": f"Temperatura está aumentando ({trend['slope']:.2f}°C/hora).",
                    })
                elif trend["direction"] == "decreasing":
                    insights.append({
                        "type": "info",
                        "title": "Tendência de Diminuição de Temperatura",
                        "message": f"Temperatura está diminuindo ({abs(trend['slope']):.2f}°C/hora).",
                    })

        # Humidity analysis
        if "relative_humidity_2m" in df.columns:
            humidity = df["relative_humidity_2m"].tolist()
            if humidity:
                avg_humidity = np.mean(humidity)
                if avg_humidity > 80:
                    warnings.append({
                        "type": "warning",
                        "title": "Alta Umidade",
                        "message": f"Umidade média alta: {avg_humidity:.1f}%. Maior chance de precipitação.",
                    })
                elif avg_humidity < 30:
                    warnings.append({
                        "type": "info",
                        "title": "Baixa Umidade",
                        "message": f"Umidade média baixa: {avg_humidity:.1f}%. Condições secas.",
                    })

        # Precipitation analysis
        if "precipitation" in df.columns:
            precipitation = df["precipitation"].tolist()
            if precipitation:
                total_precipitation = np.sum(precipitation)
                max_precipitation = np.max(precipitation)
                if total_precipitation > 10:
                    warnings.append({
                        "type": "alert",
                        "title": "Precipitação Significativa",
                        "message": f"Precipitação total: {total_precipitation:.2f}mm. Máximo: {max_precipitation:.2f}mm. Impacto na geração solar.",
                    })

        # Wind analysis
        if "wind_speed_10m" in df.columns:
            wind = df["wind_speed_10m"].tolist()
            if wind:
                avg_wind = np.mean(wind)
                max_wind = np.max(wind)
                if max_wind > 20:
                    warnings.append({
                        "type": "warning",
                        "title": "Vento Forte",
                        "message": f"Velocidade máxima do vento: {max_wind:.1f} km/h. Média: {avg_wind:.1f} km/h.",
                    })

        return {
            "insights": insights,
            "warnings": warnings,
            "pattern_count": len(insights) + len(warnings),
        }

    async def generate_insights(self, force_refresh: bool = False) -> Dict:
        """Generate comprehensive insights from weather data with caching"""
        cache_key = "insights:latest"
        
        # Check cache first
        if not force_refresh:
            cached = self.cache.get(cache_key)
            if cached:
                cached["from_cache"] = True
                return cached
        
        try:
            # Get recent data
            data = await self.data_service.get_recent_data(limit=50)
            if not data:
                result = {
                    "timestamp": datetime.now().isoformat(),
                    "insights": [],
                    "summary": "Nenhum dado disponível para análise.",
                    "from_cache": False,
                }
                return result

            # Prepare DataFrame
            df = self.prepare_dataframe(data)

            # Analyze patterns
            analysis = self.analyze_weather_patterns(df)

            # Get latest data point
            latest = data[0] if data else None

            # Combine insights and warnings
            all_insights = analysis.get("insights", []) + analysis.get("warnings", [])

            # Add ML predictions if enough data
            predictions = {}
            if "temperature_2m" in df.columns:
                temps = df["temperature_2m"].tolist()
                if len(temps) >= settings.min_data_points:
                    predicted_temp = self.predict_temperature(temps, hours_ahead=24)
                    if predicted_temp is not None:
                        predictions["temperature_24h"] = predicted_temp
                        all_insights.append({
                            "type": "info",
                            "title": "Previsão de Temperatura",
                            "message": f"Previsão de temperatura para 24h: {predicted_temp:.1f}°C.",
                        })

            # Add comparative analysis
            comparative = await self.compare_with_previous_periods(data)
            if comparative:
                all_insights.extend(comparative.get("insights", []))

            # Add advanced predictions (rain probability, weather classification)
            advanced_predictions = self.generate_advanced_predictions(df)
            if advanced_predictions:
                predictions.update(advanced_predictions.get("predictions", {}))
                all_insights.extend(advanced_predictions.get("insights", []))

            # Generate summary
            summary = f"Análise baseada em {len(data)} registros climáticos. "
            if latest:
                summary += f"Último registro: {latest.get('temperature_2m', 'N/A')}°C, "
                summary += f"umidade {latest.get('relative_humidity_2m', 'N/A')}%."

            result = {
                "timestamp": datetime.now().isoformat(),
                "insights": all_insights,
                "predictions": predictions,
                "summary": summary,
                "data_points": len(data),
                "pattern_count": analysis.get("pattern_count", 0),
                "from_cache": False,
            }
            
            # Cache the result
            self.cache.set(cache_key, result)
            
            return result
        except Exception as e:
            logger.error("Failed to generate insights", error=str(e))
            raise

    async def compare_with_previous_periods(self, current_data: List[Dict]) -> Optional[Dict]:
        """Compare current data with previous periods"""
        if not current_data or len(current_data) < 5:
            return None
        
        try:
            # Get date range for current period (last 24 hours)
            now = datetime.now()
            current_start = now - timedelta(hours=24)
            previous_start = current_start - timedelta(hours=24)
            
            # Get previous period data
            previous_data = await self.data_service.get_data_by_date_range(
                previous_start, current_start
            )
            
            if not previous_data:
                return None
            
            # Prepare DataFrames
            df_current = self.prepare_dataframe(current_data)
            df_previous = self.prepare_dataframe(previous_data)
            
            insights = []
            
            # Compare temperature
            if "temperature_2m" in df_current.columns and "temperature_2m" in df_previous.columns:
                current_avg = np.mean(df_current["temperature_2m"])
                previous_avg = np.mean(df_previous["temperature_2m"])
                
                if previous_avg > 0:
                    diff_percent = ((current_avg - previous_avg) / previous_avg) * 100
                    if abs(diff_percent) > 5:  # Só reportar se diferença > 5%
                        insights.append({
                            "type": "info" if diff_percent > 0 else "warning",
                            "title": "Comparação com Período Anterior",
                            "message": f"Temperatura média {abs(diff_percent):.1f}% {'acima' if diff_percent > 0 else 'abaixo'} da média do período anterior ({previous_avg:.1f}°C vs {current_avg:.1f}°C).",
                        })
            
            # Compare humidity
            if "relative_humidity_2m" in df_current.columns and "relative_humidity_2m" in df_previous.columns:
                current_avg = np.mean(df_current["relative_humidity_2m"])
                previous_avg = np.mean(df_previous["relative_humidity_2m"])
                
                if previous_avg > 0:
                    diff_percent = ((current_avg - previous_avg) / previous_avg) * 100
                    if abs(diff_percent) > 10:  # Só reportar se diferença > 10%
                        insights.append({
                            "type": "info",
                            "title": "Variação de Umidade",
                            "message": f"Umidade média {abs(diff_percent):.1f}% {'maior' if diff_percent > 0 else 'menor'} que o período anterior.",
                        })
            
            # Compare precipitation
            if "precipitation" in df_current.columns and "precipitation" in df_previous.columns:
                current_total = np.sum(df_current["precipitation"])
                previous_total = np.sum(df_previous["precipitation"])
                
                if current_total > previous_total * 1.5:
                    insights.append({
                        "type": "alert",
                        "title": "Aumento Significativo de Precipitação",
                        "message": f"Precipitação atual ({current_total:.2f}mm) é {((current_total / previous_total - 1) * 100):.1f}% maior que o período anterior.",
                    })
            
            # Find records (max/min) and compare with historical
            if "temperature_2m" in df_current.columns:
                max_temp = np.max(df_current["temperature_2m"])
                min_temp = np.min(df_current["temperature_2m"])
                current_temp_avg = np.mean(df_current["temperature_2m"])
                
                # Check if these are significant compared to historical
                all_data = await self.data_service.get_recent_data(limit=200)
                if all_data and len(all_data) > 50:
                    all_temps = [d.get("temperature_2m") for d in all_data if d.get("temperature_2m")]
                    if all_temps:
                        historical_max = np.max(all_temps)
                        historical_min = np.min(all_temps)
                        historical_avg = np.mean(all_temps)
                        
                        if historical_avg > 0:
                            if max_temp >= historical_max * 0.95:
                                insights.append({
                                    "type": "warning",
                                    "title": "Temperatura Máxima Próxima do Recorde",
                                    "message": f"Temperatura máxima atual ({max_temp:.1f}°C) está próxima do recorde histórico ({historical_max:.1f}°C).",
                                })
                            
                            if current_temp_avg > historical_avg * 1.15:
                                diff_percent = ((current_temp_avg / historical_avg - 1) * 100)
                                insights.append({
                                    "type": "info",
                                    "title": "Temperatura Acima da Média Histórica",
                                    "message": f"Temperatura média atual ({current_temp_avg:.1f}°C) está {diff_percent:.1f}% acima da média histórica ({historical_avg:.1f}°C). Condições excelentes para geração solar.",
                                })
            
            return {"insights": insights} if insights else None
        except Exception as e:
            logger.error("Failed to compare with previous periods", error=str(e))
            return None

    def generate_advanced_predictions(self, df: pd.DataFrame) -> Optional[Dict]:
        """Generate advanced predictions (rain probability, weather classification)"""
        if df.empty:
            return None
        
        insights = []
        predictions = {}
        
        # Rain probability prediction (next 3 hours)
        if "precipitation" in df.columns and "relative_humidity_2m" in df.columns:
            recent_precipitation = df["precipitation"].tail(6).tolist()  # Last 6 hours
            recent_humidity = df["relative_humidity_2m"].tail(6).tolist()
            
            if recent_precipitation and recent_humidity:
                avg_humidity = np.mean(recent_humidity)
                recent_rain = any(p > 0.1 for p in recent_precipitation)
                
                # Simple probability calculation
                if recent_rain:
                    rain_probability = min(90, 50 + (avg_humidity - 60) * 0.5)
                else:
                    rain_probability = max(10, (avg_humidity - 40) * 0.8)
                
                rain_probability = max(0, min(100, rain_probability))
                
                predictions["rain_probability_3h"] = round(rain_probability, 1)
                
                if rain_probability > 70:
                    insights.append({
                        "type": "alert",
                        "title": "Alta Probabilidade de Chuva",
                        "message": f"Alta probabilidade de chuva nas próximas 3 horas ({rain_probability:.0f}%). Prepare-se para possível impacto na geração solar.",
                    })
                elif rain_probability > 40:
                    insights.append({
                        "type": "warning",
                        "title": "Probabilidade Moderada de Chuva",
                        "message": f"Probabilidade moderada de chuva nas próximas 3 horas ({rain_probability:.0f}%).",
                    })
        
        # Weather classification (excellent, good, fair, poor)
        if "temperature_2m" in df.columns and "relative_humidity_2m" in df.columns:
            latest_temp = df["temperature_2m"].iloc[-1] if len(df) > 0 else None
            latest_humidity = df["relative_humidity_2m"].iloc[-1] if len(df) > 0 else None
            
            if latest_temp is not None and latest_humidity is not None:
                # Classification based on temperature and humidity
                score = 0
                
                # Temperature scoring (optimal range: 20-30°C for solar)
                if 20 <= latest_temp <= 30:
                    score += 40  # Optimal temperature
                elif 15 <= latest_temp < 20 or 30 < latest_temp <= 35:
                    score += 25  # Good temperature
                elif 10 <= latest_temp < 15 or 35 < latest_temp <= 40:
                    score += 10  # Fair temperature
                else:
                    score += 0  # Poor temperature
                
                # Humidity scoring (optimal: 30-60%)
                if 30 <= latest_humidity <= 60:
                    score += 30
                elif 20 <= latest_humidity < 30 or 60 < latest_humidity <= 70:
                    score += 20
                elif 10 <= latest_humidity < 20 or 70 < latest_humidity <= 80:
                    score += 10
                else:
                    score += 0
                
                # Precipitation scoring (no rain is better)
                if "precipitation" in df.columns:
                    recent_precip = df["precipitation"].tail(12).sum()  # Last 12 hours
                    if recent_precip == 0:
                        score += 30  # No precipitation
                    elif recent_precip < 1:
                        score += 15  # Light precipitation
                    else:
                        score += 0  # Significant precipitation
                
                # Classify
                if score >= 80:
                    classification = "excellent"
                    classification_pt = "Ótimo"
                    message = "Condições excelentes para geração solar e atividades ao ar livre."
                elif score >= 60:
                    classification = "good"
                    classification_pt = "Bom"
                    message = "Condições boas para geração solar."
                elif score >= 40:
                    classification = "fair"
                    classification_pt = "Regular"
                    message = "Condições regulares. Algumas limitações podem ser observadas."
                else:
                    classification = "poor"
                    classification_pt = "Ruim"
                    message = "Condições desfavoráveis. Geração solar pode estar comprometida."
                
                predictions["weather_classification"] = classification
                predictions["weather_score"] = score
                
                insights.append({
                    "type": "info" if classification in ["excellent", "good"] else "warning",
                    "title": f"Classificação do Clima: {classification_pt}",
                    "message": f"{message} (Score: {score}/100)",
                })
                
                # Activity recommendation
                if classification in ["excellent", "good"]:
                    insights.append({
                        "type": "info",
                        "title": "Recomendação",
                        "message": "Dia ideal para atividades ao ar livre e máxima geração solar.",
                    })
        
        return {"predictions": predictions, "insights": insights} if (predictions or insights) else None

