/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('WeatherController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();

    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: process.env.DEFAULT_USER_EMAIL || 'admin@gdash.com',
        password: process.env.DEFAULT_USER_PASSWORD || '123456',
      });

    authToken = loginResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/weather/logs (POST)', () => {
    it('should create a weather log', () => {
      return request(app.getHttpServer())
        .post('/api/weather/logs')
        .send({
          location: 'São Paulo',
          latitude: -23.5505,
          longitude: -46.6333,
          timestamp: new Date().toISOString(),
          temperature: 25.5,
          apparent_temperature: 26.0,
          humidity: 65,
          precipitation: 0,
          rain: 0,
          weather_code: 0,
          wind_speed: 10.5,
          wind_direction: 180,
        })
        .expect(201);
    });

    it('should reject invalid data', () => {
      return request(app.getHttpServer())
        .post('/api/weather/logs')
        .send({
          location: 'São Paulo',
          // faltam campos obrigatórios
        })
        .expect(400);
    });
  });

  describe('/api/weather/logs (GET)', () => {
    it('should return weather logs when authenticated', () => {
      return request(app.getHttpServer())
        .get('/api/weather/logs')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer()).get('/api/weather/logs').expect(401);
    });
  });

  describe('/api/weather/latest (GET)', () => {
    it('should return the latest weather log', () => {
      return request(app.getHttpServer())
        .get('/api/weather/latest')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });

  describe('/api/weather/insights (GET)', () => {
    it('should return weather insights', () => {
      return request(app.getHttpServer())
        .get('/api/weather/insights')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('summary');
          expect(res.body).toHaveProperty('averageTemperature');
          expect(res.body).toHaveProperty('comfortScore');
          expect(res.body).toHaveProperty('alerts');
        });
    });
  });

  describe('/api/weather/export/csv (GET)', () => {
    it('should export data as CSV', () => {
      return request(app.getHttpServer())
        .get('/api/weather/export/csv')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect('Content-Type', /csv/);
    });
  });

  describe('/api/weather/export/xlsx (GET)', () => {
    it('should export data as XLSX', () => {
      return request(app.getHttpServer())
        .get('/api/weather/export/xlsx')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect('Content-Type', /spreadsheet/);
    });
  });
});
