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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalService = void 0;
// src/external/external.service.ts
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const config_1 = require("@nestjs/config"); // Adicionado
let ExternalService = class ExternalService {
    httpService;
    configService;
    pokeApiUrl;
    openWeatherUrl;
    openWeatherKey;
    constructor(httpService, configService) {
        this.httpService = httpService;
        this.configService = configService;
        this.pokeApiUrl = this.configService.get('POKE_API');
        this.openWeatherUrl = this.configService.get('OPENWEATHER_API_URL');
        this.openWeatherKey = this.configService.get('OPENWEATHER_API_KEY');
    }
    async listPokemons(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const offset = (page - 1) * limit;
        const observable = this.httpService.get(`${this.pokeApiUrl}/pokemon`, {
            params: { offset, limit },
        });
        const { data } = await (0, rxjs_1.lastValueFrom)(observable);
        return {
            total: data.count,
            page,
            limit,
            results: data.results,
        };
    }
    async getPokemonDetail(name) {
        const observable = this.httpService.get(`${this.pokeApiUrl}/pokemon/${name}`);
        const { data } = await (0, rxjs_1.lastValueFrom)(observable);
        return data;
    }
    async getCurrentWeather(query) {
        const observable = this.httpService.get(`${this.openWeatherUrl}/weather`, {
            params: {
                q: query.location,
                appid: this.openWeatherKey,
                units: 'metric',
                lang: 'pt_br',
            },
        });
        const { data } = await (0, rxjs_1.lastValueFrom)(observable);
        return data;
    }
};
exports.ExternalService = ExternalService;
exports.ExternalService = ExternalService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService])
], ExternalService);
