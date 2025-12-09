"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WeatherService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const weather_repository_1 = require("./weather.repository");
const rxjs_1 = require("rxjs");
const insights_service_1 = require("./insights.service");
let WeatherService = WeatherService_1 = class WeatherService {
    http;
    repo;
    insights;
    logger = new common_1.Logger(WeatherService_1.name);
    apiKey = process.env.OPENWEATHER_API_KEY;
    apiUrl = process.env.OPENWEATHER_API_URL;
    constructor(http, repo, insights) {
        this.http = http;
        this.repo = repo;
        this.insights = insights;
    }
    async getInsights(location) {
        if (!location) {
            throw new common_1.HttpException('location is required', common_1.HttpStatus.BAD_REQUEST);
        }
        const url = `${this.apiUrl}/weather?q=${location}&appid=${this.apiKey}&units=metric`;
        let weather;
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.http.get(url));
            weather = data;
        }
        catch (e) {
            throw new common_1.HttpException('failed to fetch weather', common_1.HttpStatus.BAD_GATEWAY);
        }
        const log = {
            location,
            temperature: weather.main.temp,
            humidity: weather.main.humidity,
            pressure: weather.main.pressure ?? null,
            source: 'openweather',
            recordedAt: new Date(),
        };
        await this.repo.save(log);
        const logs = await this.repo.findByLocation(location);
        const temps = logs.map(l => l.temperature);
        const hums = logs.map(l => l.humidity);
        const summary = {
            location,
            count: logs.length,
            avgTemperature: this.avg(temps),
            minTemperature: Math.min(...temps),
            maxTemperature: Math.max(...temps),
            avgHumidity: this.avg(hums),
            trend: 'unknown',
        };
        const aiSummary = await this.insights.generateInsight(summary);
        return { ...summary, aiSummary };
    }
    avg(arr) {
        return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    }
    async generateInsights(dto) {
        return {
            ...dto,
            aiSummary: await this.insights.generateInsight(dto),
        };
    }
    async createLog(dto) {
        return this.repo.save({
            ...dto,
            recordedAt: new Date(),
            source: dto.source ?? 'manual',
        });
    }
    async listLogs(query) {
        if (query.location) {
            return this.repo.findByLocation(query.location);
        }
        return this.repo.findAll();
    }
};
exports.WeatherService = WeatherService;
exports.WeatherService = WeatherService = WeatherService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        weather_repository_1.WeatherRepository,
        insights_service_1.InsightsService])
], WeatherService);
