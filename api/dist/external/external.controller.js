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
exports.ExternalController = void 0;
const common_1 = require("@nestjs/common");
const external_service_1 = require("./external.service");
const pokemon_list_query_dto_1 = require("./dto/pokemon-list-query.dto");
const current_weather_query_dto_1 = require("./dto/current-weather-query.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let ExternalController = class ExternalController {
    externalService;
    constructor(externalService) {
        this.externalService = externalService;
    }
    list(query) {
        return this.externalService.listPokemons(query);
    }
    detail(name) {
        return this.externalService.getPokemonDetail(name);
    }
    currentWeather(query) {
        return this.externalService.getCurrentWeather(query);
    }
};
exports.ExternalController = ExternalController;
__decorate([
    (0, common_1.Get)('pokemon'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pokemon_list_query_dto_1.PokemonListQueryDto]),
    __metadata("design:returntype", void 0)
], ExternalController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('pokemon/:name'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ExternalController.prototype, "detail", null);
__decorate([
    (0, common_1.Get)('weather/current'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [current_weather_query_dto_1.CurrentWeatherQueryDto]),
    __metadata("design:returntype", void 0)
], ExternalController.prototype, "currentWeather", null);
exports.ExternalController = ExternalController = __decorate([
    (0, common_1.Controller)('external'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [external_service_1.ExternalService])
], ExternalController);
