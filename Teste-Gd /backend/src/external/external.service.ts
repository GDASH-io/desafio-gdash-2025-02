import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ExternalService {
    constructor(private readonly httpService: HttpService) { }

    async findAll(limit: number = 20, offset: number = 0) {
        // Busca todos os times do Brasileirão
        const { data } = await firstValueFrom(
            this.httpService.get(
                `https://www.thesportsdb.com/api/v1/json/3/search_all_teams.php?l=Brazilian%20Serie%20A`,
            ),
        );

        const teams = data.teams || [];

        // Paginação em memória
        const paginatedTeams = teams.slice(Number(offset), Number(offset) + Number(limit));

        return {
            count: teams.length,
            results: paginatedTeams.map(team => ({
                name: team.strTeam,
                logo: team.strBadge,
                id: team.idTeam
            }))
        };
    }

    async findOne(name: string) {
        // A API de busca por nome é: searchteams.php?t=Arsenal
        const { data } = await firstValueFrom(
            this.httpService.get(`https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${name}`),
        );

        const team = data.teams ? data.teams[0] : null;
        return team;
    }
}
