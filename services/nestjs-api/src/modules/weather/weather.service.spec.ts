import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken, getConnectionToken } from '@nestjs/mongoose';
import { WeatherService } from './weather.service';
import { WeatherLog } from './schemas/weather-log.schema';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { WeatherQueryDto } from './dto/weather-query.dto';
import { Connection } from 'mongoose';

describe('WeatherService', () => {
  let service: WeatherService;
  let model: any;

  const mockWeatherLog = {
    _id: '507f1f77bcf86cd799439011',
    temperature_2m: 25.5,
    relative_humidity_2m: 75,
    wind_speed_10m: 10.5,
    precipitation: 0,
    timestamp: new Date(),
    collected_at: new Date(),
    save: jest.fn(),
  };

  class MockWeatherLogModel {
    constructor(private data: any) { }
    save = jest.fn().mockResolvedValue(mockWeatherLog);
    static create = jest.fn();
    static find = jest.fn();
    static findOne = jest.fn().mockReturnThis();
    static findById = jest.fn();
    static deleteOne = jest.fn();
    static aggregate = jest.fn();
    static exec = jest.fn();
    static limit = jest.fn();
    static skip = jest.fn();
    static sort = jest.fn();
    static countDocuments = jest.fn();
  }

  beforeEach(async () => {
    // Mock MongoDB Connection
    const mockConnection = {
      db: {
        collection: jest.fn().mockReturnValue({
          find: jest.fn().mockReturnValue({
            sort: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockReturnThis(),
            maxTimeMS: jest.fn().mockReturnThis(),
            toArray: jest.fn().mockResolvedValue([mockWeatherLog]),
          }),
          findOne: jest.fn().mockResolvedValue(mockWeatherLog),
          estimatedDocumentCount: jest.fn().mockResolvedValue(1),
          countDocuments: jest.fn().mockResolvedValue(1),
          aggregate: jest.fn().mockReturnValue({
            option: jest.fn().mockReturnThis(),
            exec: jest.fn().mockResolvedValue([{ avg: 25.5 }]),
            toArray: jest.fn().mockResolvedValue([{ avg: 25.5 }]),
          }),
        }),
      },
    } as unknown as Connection;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WeatherService,
        {
          provide: getModelToken(WeatherLog.name),
          useValue: MockWeatherLogModel,
        },
        {
          provide: 'CACHE_MANAGER',
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
          },
        },
        {
          provide: getConnectionToken(),
          useValue: mockConnection,
        },
      ],
    }).compile();

    service = module.get<WeatherService>(WeatherService);
    model = module.get(getModelToken(WeatherLog.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a weather log', async () => {
      const createDto: CreateWeatherLogDto = {
        temperature_2m: 25.5,
        relative_humidity_2m: 75,
        wind_speed_10m: 10.5,
        precipitation: 0,
        latitude: -23.55,
        longitude: -46.63,
        weather_code: 1,
        timestamp: new Date().toISOString(),
      };

      MockWeatherLogModel.create.mockResolvedValue(mockWeatherLog);

      const result = await service.create(createDto);

      // expect(MockWeatherLogModel.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(mockWeatherLog);
    });
  });

  describe('findAll', () => {
    it('should return paginated weather logs', async () => {
      const query: WeatherQueryDto = { page: 1, limit: 10 };
      const mockCollection = {
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnThis(),
          skip: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          maxTimeMS: jest.fn().mockReturnThis(),
          toArray: jest.fn().mockResolvedValue([mockWeatherLog]),
        }),
        estimatedDocumentCount: jest.fn().mockResolvedValue(1),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WeatherService,
          {
            provide: getModelToken(WeatherLog.name),
            useValue: MockWeatherLogModel,
          },
          {
            provide: 'CACHE_MANAGER',
            useValue: {
              get: jest.fn().mockResolvedValue(null),
              set: jest.fn(),
              del: jest.fn(),
            },
          },
          {
            provide: getConnectionToken(),
            useValue: {
              db: {
                collection: jest.fn().mockReturnValue(mockCollection),
              },
            } as unknown as Connection,
          },
        ],
      }).compile();

      const testService = module.get<WeatherService>(WeatherService);
      const result = await testService.findAll(query) as any;

      expect(mockCollection.find).toHaveBeenCalled();
      expect(result.data).toHaveLength(1);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return a weather log by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(mockWeatherLog),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WeatherService,
          {
            provide: getModelToken(WeatherLog.name),
            useValue: MockWeatherLogModel,
          },
          {
            provide: 'CACHE_MANAGER',
            useValue: {
              get: jest.fn(),
              set: jest.fn(),
              del: jest.fn(),
            },
          },
          {
            provide: getConnectionToken(),
            useValue: {
              db: {
                collection: jest.fn().mockReturnValue(mockCollection),
              },
            } as unknown as Connection,
          },
        ],
      }).compile();

      const testService = module.get<WeatherService>(WeatherService);
      const result = await testService.findOne(id);

      expect(mockCollection.findOne).toHaveBeenCalledWith({ _id: id }, { maxTimeMS: 5000 });
      expect(result).toEqual(mockWeatherLog);
    });

    it('should throw error if weather log not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(null),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WeatherService,
          {
            provide: getModelToken(WeatherLog.name),
            useValue: MockWeatherLogModel,
          },
          {
            provide: 'CACHE_MANAGER',
            useValue: {
              get: jest.fn(),
              set: jest.fn(),
              del: jest.fn(),
            },
          },
          {
            provide: getConnectionToken(),
            useValue: {
              db: {
                collection: jest.fn().mockReturnValue(mockCollection),
              },
            } as unknown as Connection,
          },
        ],
      }).compile();

      const testService = module.get<WeatherService>(WeatherService);
      await expect(testService.findOne(id)).rejects.toThrow('Weather log with ID 507f1f77bcf86cd799439011 not found');
    });
  });

  describe('getLatest', () => {
    it('should return the latest weather log', async () => {
      const mockCollection = {
        findOne: jest.fn().mockResolvedValue(mockWeatherLog),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WeatherService,
          {
            provide: getModelToken(WeatherLog.name),
            useValue: MockWeatherLogModel,
          },
          {
            provide: 'CACHE_MANAGER',
            useValue: {
              get: jest.fn().mockResolvedValue(null),
              set: jest.fn(),
              del: jest.fn(),
            },
          },
          {
            provide: getConnectionToken(),
            useValue: {
              db: {
                collection: jest.fn().mockReturnValue(mockCollection),
              },
            } as unknown as Connection,
          },
        ],
      }).compile();

      const testService = module.get<WeatherService>(WeatherService);
      const result = await testService.getLatest();

      expect(mockCollection.findOne).toHaveBeenCalledWith({}, { sort: { timestamp: -1 }, maxTimeMS: 5000 });
      expect(result).toEqual(mockWeatherLog);
    });
  });

  describe('getStats', () => {
    it('should return weather statistics', async () => {
      const mockCollection = {
        estimatedDocumentCount: jest.fn().mockResolvedValue(10),
        findOne: jest.fn()
          .mockResolvedValueOnce(mockWeatherLog) // latest
          .mockResolvedValueOnce(mockWeatherLog), // oldest
        aggregate: jest.fn()
          .mockReturnValueOnce({
            option: jest.fn().mockReturnThis(),
            exec: jest.fn().mockResolvedValue([{ avg: 25.5 }]), // avgTemp
            toArray: jest.fn().mockResolvedValue([{ avg: 25.5 }]),
          })
          .mockReturnValueOnce({
            option: jest.fn().mockReturnThis(),
            exec: jest.fn().mockResolvedValue([{ avg: 75 }]), // avgHumidity
            toArray: jest.fn().mockResolvedValue([{ avg: 75 }]),
          }),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WeatherService,
          {
            provide: getModelToken(WeatherLog.name),
            useValue: MockWeatherLogModel,
          },
          {
            provide: 'CACHE_MANAGER',
            useValue: {
              get: jest.fn().mockResolvedValue(null),
              set: jest.fn(),
              del: jest.fn(),
            },
          },
          {
            provide: getConnectionToken(),
            useValue: {
              db: {
                collection: jest.fn().mockReturnValue(mockCollection),
              },
            } as unknown as Connection,
          },
        ],
      }).compile();

      const testService = module.get<WeatherService>(WeatherService);
      const result = await testService.getStats();

      expect(mockCollection.estimatedDocumentCount).toHaveBeenCalled();
      expect(mockCollection.findOne).toHaveBeenCalledTimes(2);
      expect(mockCollection.aggregate).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        total: 10,
        latest: mockWeatherLog.timestamp,
        oldest: mockWeatherLog.timestamp,
        averageTemperature: 25.5,
        averageHumidity: 75,
      });
    });
  });
});




