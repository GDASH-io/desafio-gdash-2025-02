import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

export interface WeatherLogProps {
  location: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCondition: string;
  rainProbability?: number;
  timestamp: Date;
  collectedAt: Date;
}

export class WeatherLog extends Entity<WeatherLogProps> {
  get location() {
    return this.props.location;
  }

  get latitude() {
    return this.props.latitude;
  }

  get longitude() {
    return this.props.longitude;
  }

  get temperature() {
    return this.props.temperature;
  }

  get humidity() {
    return this.props.humidity;
  }

  get windSpeed() {
    return this.props.windSpeed;
  }

  get weatherCondition() {
    return this.props.weatherCondition;
  }

  get rainProbability() {
    return this.props.rainProbability;
  }

  get timestamp() {
    return this.props.timestamp;
  }

  get collectedAt() {
    return this.props.collectedAt;
  }

  static create(props: WeatherLogProps, id?: UniqueEntityID) {
    const weatherLog = new WeatherLog(
      {
        ...props,
        collectedAt: props.collectedAt ?? new Date(),
      },
      id,
    );

    return weatherLog;
  }
}
