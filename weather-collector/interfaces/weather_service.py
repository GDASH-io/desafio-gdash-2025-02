#Abstract Weather Service interface
from abc import ABC, abstractmethod
from models.weather import Weather


class WeatherService(ABC):
    #Abstract base class for weather services
    @abstractmethod
    def get_current(self, latitude: float, longitude: float) -> Weather:
        pass