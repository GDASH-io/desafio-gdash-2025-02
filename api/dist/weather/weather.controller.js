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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherController = void 0;
const common_1 = require("@nestjs/common");
const weather_service_1 = require("./weather.service");
const weather_query_dto_1 = require("./dto/weather-query.dto");
const create_weather_log_dto_1 = require("./dto/create-weather-log.dto");
const insights_request_dto_1 = require("./dto/insights-request.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let WeatherController = class WeatherController {
    weatherService;
    constructor(weatherService) {
        this.weatherService = weatherService;
    }
    async getInsightsAuto(query) {
        return this.weatherService.getInsights(query.location);
    }
    async getInsightsManual(dto) {
        return this.weatherService.generateInsights(dto);
    }
    async createLog(dto) {
        return this.weatherService.createLog(dto);
    }
    async listLogs(query) {
        return this.weatherService.listLogs(query);
    }
    async exportCsv(query, res) {
        const logs = await this.weatherService.listLogs(query);
        const header = [
            'source',
            'location',
            'temperature',
            'humidity',
            'pressure',
            'recordedAt',
        ];
        const rows = logs.map((log) => [
            log.source,
            log.location,
            log.temperature,
            log.humidity,
            log.pressure,
            new Date(log.recordedAt).toISOString(),
        ]);
        const lines = [
            header.join(','),
            ...rows.map(row => row.map(v => `"${v}"`).join(',')),
        ];
        const csv = lines.join('\n');
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="weather_logs.csv"');
        return res.send(csv);
    }
    async exportXlsx(query, res) {
        const logs = await this.weatherService.listLogs(query);
        const ExcelJS = require('exceljs');
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Weather Logs');
        sheet.addRow([
            'source',
            'location',
            'temperature',
            'humidity',
            'pressure',
            'recordedAt',
        ]);
        logs.forEach((log) => {
            sheet.addRow([
                log.source,
                log.location,
                log.temperature,
                log.humidity,
                log.pressure,
                new Date(log.recordedAt).toISOString(),
            ]);
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="weather_logs.xlsx"');
        await workbook.xlsx.write(res);
        res.end();
    }
};
exports.WeatherController = WeatherController;
__decorate([
    (0, common_1.Get)('insights'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [weather_query_dto_1.WeatherQueryDto]),
    __metadata("design:returntype", Promise)
], WeatherController.prototype, "getInsightsAuto", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('insights'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [insights_request_dto_1.InsightsRequestDto]),
    __metadata("design:returntype", Promise)
], WeatherController.prototype, "getInsightsManual", null);
__decorate([
    (0, common_1.Post)('logs'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_weather_log_dto_1.CreateWeatherLogDto]),
    __metadata("design:returntype", Promise)
], WeatherController.prototype, "createLog", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('logs'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [weather_query_dto_1.WeatherQueryDto]),
    __metadata("design:returntype", Promise)
], WeatherController.prototype, "listLogs", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('export.csv'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [weather_query_dto_1.WeatherQueryDto, Object]),
    __metadata("design:returntype", Promise)
], WeatherController.prototype, "exportCsv", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('export.xlsx'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [weather_query_dto_1.WeatherQueryDto, Object]),
    __metadata("design:returntype", Promise)
], WeatherController.prototype, "exportXlsx", null);
exports.WeatherController = WeatherController = __decorate([
    (0, common_1.Controller)('weather'),
    __metadata("design:paramtypes", [weather_service_1.WeatherService])
], WeatherController);
