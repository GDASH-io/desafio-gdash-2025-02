import { NasaAsteroid } from './nasa-response.dto';

export interface NasaFeedRawResponse {
   element_count: number;
   near_earth_objects: {
      [date: string]: NasaAsteroid[];
   };
   links?: any;
}
