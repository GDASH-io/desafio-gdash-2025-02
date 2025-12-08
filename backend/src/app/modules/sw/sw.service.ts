import { Injectable } from '@nestjs/common';
import { SwApiService } from './swapi.service';

@Injectable()
export class SwService {
  constructor(private swapiService: SwApiService) {}

  async findAll() {
    try {
      return await this.swapiService.listAllPerson();
    } catch (err) {
      console.log('unexpected error: ', err);
    }
  }

  async findOne(id: string) {
    try {
      return await this.swapiService.listOnePerson(id);
    } catch (err) {
      console.log('unexpected error: ', err);
    }
  }
}
