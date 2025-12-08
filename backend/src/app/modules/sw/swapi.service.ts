import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom } from 'rxjs';

@Injectable()
export class SwApiService {
  constructor(private readonly httpService: HttpService) {}

  async listAllPerson(): Promise<any> {
    const { data } = await firstValueFrom(
      this.httpService.get<any>('/people').pipe(
        catchError((error: AxiosError) => {
          console.error(error);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }

  async listOnePerson(id: string): Promise<any> {
    const { data } = await firstValueFrom(
      this.httpService.get<any>(`/people/${id}/`).pipe(
        catchError((error: AxiosError) => {
          console.error(error);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }
}
