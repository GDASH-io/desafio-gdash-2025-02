import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class StarWarsService {
  private readonly BASE_URL = 'https://swapi.dev/api/people';

  constructor(private http: HttpService) {}

  async list(page: number) {
    const url = `${this.BASE_URL}/?page=${page}`;

    try {
      const { data } = await firstValueFrom(this.http.get(url));

      return {
        data: data.results,
        meta: {
          count: data.count,
          next: data.next,
          previous: data.previous,
          page,
        },
      };
    } catch (err) {
      throw new ServiceUnavailableException('SWAPI offline ou falhou');
    }
  }
}
