/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { WeatherService } from './weather.service';
import { Weather } from '../schemas/weather.schema';

describe('WeatherService', () => {
  let service: WeatherService;
  let mockWeatherModel: any;

  const mockWeatherData = {
    location: 'São Paulo',
    latitude: -23.5505,
    longitude: -46.6333,
    timestamp: new Date(),
    temperature: 25.5,
    apparent_temperature: 26.0,
    humidity: 65,
    precipitation: 0,
    rain: 0,
    weather_code: 0,
    wind_speed: 10.5,
    wind_direction: 180,
  };

  beforeEach(async () => {
    mockWeatherModel = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      exec: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WeatherService,
        {
          provide: getModelToken(Weather.name),
          useValue: mockWeatherModel,
        },
      ],
    }).compile();

    service = module.get<WeatherService>(WeatherService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a weather log', async () => {
      const mockSave = jest.fn().mockResolvedValue(mockWeatherData);

      const mockModel = jest.fn().mockImplementation((dto) => ({
        ...dto,
        save: mockSave,
      }));

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WeatherService,
          {
            provide: getModelToken(Weather.name),
            useValue: mockModel,
          },
        ],
      }).compile();

      const testService = module.get<WeatherService>(WeatherService);
      await testService.create(mockWeatherData as any);

      expect(mockSave).toHaveBeenCalled();
    });
  });

  describe('generateInsights', () => {
    it('should generate insights with no data', async () => {
      mockWeatherModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
      });

      const insights = await service.generateInsights();

      expect(insights.summary).toContain('Nenhum dado disponível');
      expect(insights.totalRecords).toBe(0);
      expect(insights.comfortScore).toBe(0);
    });

    it('should generate insights with data', async () => {
      const mockData = Array(20)
        .fill(null)
        .map((_, i) => ({
          ...mockWeatherData,
          temperature: 25 + i * 0.5,
          humidity: 60 + i,
        }));

      mockWeatherModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockData),
      });

      const insights = await service.generateInsights();

      expect(insights.totalRecords).toBe(20);
      expect(insights.averageTemperature).toBeGreaterThan(0);
      expect(insights.averageHumidity).toBeGreaterThan(0);
      expect(insights.comfortScore).toBeGreaterThanOrEqual(0);
      expect(insights.comfortScore).toBeLessThanOrEqual(100);
    });

    it('should detect rising temperature trend', async () => {
      const mockData = Array(20)
        .fill(null)
        .map((_, i) => ({
          ...mockWeatherData,
          temperature: 40 - i * 2,
          humidity: 60,
        }));

      mockWeatherModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockData),
      });

      const insights = await service.generateInsights();

      expect(insights.trend).toBe('rising');
      expect(insights.alerts).toContain('Temperaturas em elevação');
    });

    it('should generate alert for extreme heat', async () => {
      const mockData = Array(20)
        .fill(null)
        .map(() => ({
          ...mockWeatherData,
          temperature: 38,
          humidity: 60,
        }));

      mockWeatherModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockData),
      });

      const insights = await service.generateInsights();

      expect(insights.alerts).toContain('Calor extremo detectado');
    });

    it('should calculate comfort score correctly', async () => {
      const mockData = Array(10)
        .fill(null)
        .map(() => ({
          ...mockWeatherData,
          temperature: 23,
          humidity: 50,
        }));

      mockWeatherModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockData),
      });

      const insights = await service.generateInsights();

      expect(insights.comfortScore).toBeGreaterThan(90);
    });
  });

  describe('findRecent', () => {
    it('should find recent weather logs', async () => {
      const mockData = [mockWeatherData];

      mockWeatherModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockData),
      });

      const result = await service.findRecent(24);

      expect(mockWeatherModel.find).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });
  });

  describe('getLatest', () => {
    it('should get the latest weather log', async () => {
      mockWeatherModel.findOne = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockWeatherData),
      });

      const result = await service.getLatest();

      expect(mockWeatherModel.findOne).toHaveBeenCalled();
      expect(result).toEqual(mockWeatherData);
    });
  });
});
