import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { map } from 'rxjs/operators';
import { lastValueFrom } from 'rxjs';
import { format, addDays } from 'date-fns';
import { NasaResponseDto } from './dto/nasa-response.dto';
import { NasaFeedRawResponse } from './dto/nasa-feed-reponse.dto';

@Injectable()
export class NasaService {
   constructor(private readonly httpService: HttpService) {}

   async getAsteroids(
      page: number = 0,
      size: number = 20,
   ): Promise<NasaResponseDto> {
      const today = new Date();
      const endDate = addDays(today, 7);

      const startStr = format(today, 'yyyy-MM-dd');
      const endStr = format(endDate, 'yyyy-MM-dd');
      const apiKey = process.env.NASA_API_KEY;

      const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startStr}&end_date=${endStr}&api_key=${apiKey}`;

      const request$ = this.httpService.get<NasaFeedRawResponse>(url).pipe(
         map((response) => {
            const neoData = response.data.near_earth_objects;

            const allAsteroids = Object.values(neoData).flat();

            allAsteroids.sort((a, b) => {
               const dateA =
                  a.close_approach_data?.[0]?.close_approach_date || '';
               const dateB =
                  b.close_approach_data?.[0]?.close_approach_date || '';
               return dateA.localeCompare(dateB);
            });

            const totalElements = allAsteroids.length;
            const totalPages = Math.ceil(totalElements / size);

            const startIndex = page * size;
            const endIndex = startIndex + size;

            const paginatedAsteroids = allAsteroids.slice(startIndex, endIndex);

            return {
               near_earth_objects: paginatedAsteroids,
               page: {
                  size: size,
                  total_elements: totalElements,
                  total_pages: totalPages,
                  number: page,
               },
            };
         }),
      );

      return await lastValueFrom(request$);
   }
}
