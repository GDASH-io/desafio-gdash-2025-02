import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import { authService } from './auth';

// Mock the API module - create mock directly in factory without external references
vi.mock('./api', () => {
  const mockPost = vi.fn();
  return {
    default: {
      post: mockPost,
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
    __mockPost: mockPost, // Export for test access via getMockedApi
  };
});

// Import the mocked module to access the mock
import apiModule from './api';

// Helper to get the mocked post function
function getMockedPost(): MockedFunction<any> {
  // Access the mock through the module's post property
  return (apiModule as any).post as MockedFunction<any>;
}

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('authService', () => {
  beforeEach(() => {
    localStorageMock.clear();
    const mockPost = getMockedPost();
    mockPost.mockClear();
  });

  describe('login', () => {
    it('should login successfully and store token', async () => {
      const mockPost = getMockedPost();
      const mockResponse = {
        data: {
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          user: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User',
            role: 'admin',
          },
        },
      };

      mockPost.mockResolvedValue(mockResponse);

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(mockPost).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      });
      expect(localStorage.getItem('token')).toBe('mock-access-token');
      expect(result).toEqual(mockResponse.data);
    });

    it('should throw error on login failure', async () => {
      const mockPost = getMockedPost();
      const mockError = new Error('Invalid credentials');
      mockPost.mockRejectedValue(mockError);

      await expect(
        authService.login({
          email: 'test@example.com',
          password: 'wrong-password',
        }),
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('logout', () => {
    it('should remove token and redirect to login', () => {
      localStorage.setItem('token', 'mock-token');
      
      // Mock window.location
      delete (window as any).location;
      (window as any).location = { href: '' };

      authService.logout();

      expect(localStorage.getItem('token')).toBeNull();
      expect(window.location.href).toBe('/login');
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      localStorage.setItem('token', 'mock-token');
      expect(authService.getToken()).toBe('mock-token');
    });

    it('should return null when no token', () => {
      localStorage.removeItem('token');
      expect(authService.getToken()).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('token', 'mock-token');
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false when no token', () => {
      localStorage.removeItem('token');
      expect(authService.isAuthenticated()).toBe(false);
    });
  });
});
