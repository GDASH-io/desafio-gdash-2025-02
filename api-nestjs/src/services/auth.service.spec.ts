/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from './users.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUser = {
    _id: '123',
    email: 'test@example.com',
    name: 'Test User',
    password: '$2b$10$hashed_password',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            validateUser: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user data without password when credentials are valid', async () => {
      const userPayload = {
        _id: mockUser._id,
        email: mockUser.email,
        name: mockUser.name,
      };

      jest
        .spyOn(usersService, 'validateUser')
        .mockResolvedValue(userPayload as any);

      const result = await service.validateUser(
        'test@example.com',
        'correct_password',
      );

      expect(result).toBeDefined();
      expect(result?.email).toBe(mockUser.email);
      expect(result).not.toHaveProperty('password');
    });

    it('should return null when user is not found', async () => {
      jest.spyOn(usersService, 'validateUser').mockResolvedValue(null);

      const result = await service.validateUser(
        'nonexistent@example.com',
        'password',
      );

      expect(result).toBeNull();
    });

    it('should return null when password is incorrect', async () => {
      jest.spyOn(usersService, 'validateUser').mockResolvedValue(null);

      const result = await service.validateUser(
        'test@example.com',
        'wrong_password',
      );

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access token for valid user', () => {
      const mockToken = 'mock_jwt_token';
      jest.spyOn(jwtService, 'sign').mockReturnValue(mockToken);

      const result = service.login(mockUser as any);

      expect(result).toHaveProperty('access_token');
      expect(result.access_token).toBe(mockToken);
      expect(jwtService.sign).toHaveBeenCalledWith({
        email: mockUser.email,
        sub: mockUser._id,
      });
    });
  });
});
