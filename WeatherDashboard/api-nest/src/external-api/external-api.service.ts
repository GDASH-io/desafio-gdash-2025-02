import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface EldenRingBosses {
    id: string;
    name: string;
    image: string;
    region: string;
    description: string;
    location: string;
    drops: string[];
    healthPoints?: number;
}

export interface EldenRingBossListResponse {
    count: number;
    total: number;
    data: EldenRingBosses[];
}

interface BossListParams {
    page?: number;
    limit?: number;
    name?: string;
}

@Injectable()
export class ExternalApiService {
    private readonly BASE_URL = 'https://eldenring.fanapis.com/api';

    constructor(private readonly http: HttpService) {}

    async getBosses(params: BossListParams): Promise<EldenRingBossListResponse & { totalPages: number }> {
        const { page = 0, limit = 10, name = '' } = params;

        if (!name) {
            const url = `${this.BASE_URL}/bosses?page=${page}&limit=${limit}`;
            const response = await firstValueFrom(
                this.http.get<EldenRingBossListResponse>(url),
            );
            const { count, total, data } = response.data;

            return {
                count,
                total,
                data,
                totalPages: Math.ceil(total / limit) - 1,
            }
        };

        const allFiltered: EldenRingBosses[] = [];
        let apiPage = 0;

        while (true) {
            const url = `${this.BASE_URL}/bosses?page=${apiPage}&limit=${limit}&name=${encodeURIComponent(
                name,
            )}`;
            const response = await firstValueFrom(
                this.http.get<EldenRingBossListResponse>(url),
            );
            const { count, data } = response.data;

            if (count === 0) {
                break;
            }

            allFiltered.push(...data);

            if (count < limit) {
                break;
            }

            apiPage++;
        }

        const total = allFiltered.length;
        const totalPages = Math.ceil(total / limit) - 1;

        const start = page * limit;
        const end = start + limit;
        const pageData = allFiltered.slice(start, end);

        return {
            count: pageData.length,
            total,
            data: pageData,
            totalPages,
        };
    }

    async getBossById(id: string): Promise<EldenRingBosses> {
        const url = `${this.BASE_URL}/bosses/${id}`;
        const response = await firstValueFrom(this.http.get<EldenRingBosses>(url));
        return response.data;
    }
}
