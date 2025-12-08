import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { WeatherLog } from './weather.schema'

@Injectable()
export class WeatherService {
  constructor(@InjectModel(WeatherLog.name) private model: Model<WeatherLog>) {}

  create(data: Partial<WeatherLog>) {
    return this.model.create(data)
  }

  list(limit = 100, page = 1) {
    const skip = (page - 1) * limit
    return this.model.find().sort({ timestamp: -1 }).skip(skip).limit(limit).lean()
  }

  async stats() {
    const last = await this.model.find().sort({ timestamp: -1 }).limit(50).lean()
    if (last.length === 0) return { count: 0 }
    const avgTemp = last.reduce((a, b) => a + (b.temperature || 0), 0) / last.length
    const avgHumidity = last.reduce((a, b) => a + (b.humidity || 0), 0) / last.length
    const temps = last.map(x => x.temperature || 0)
    const trend = temps.length >= 2 && temps[0] > temps[temps.length - 1] ? 'caindo' : 'subindo'
    return { count: last.length, avgTemp, avgHumidity, trend }
  }
}

