import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';

@Injectable()
export class AppService {
  constructor(
    @InjectConnection() private connection: Connection,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) { }

  async getHealth() {
    const checks = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'nestjs-api',
      version: '1.0.0',
      uptime: process.uptime(),
      dependencies: {
        mongodb: await this.checkMongoDB(),
        cache: await this.checkCache(),
      },
    };

    // Overall status is unhealthy if any dependency is down
    const allHealthy = Object.values(checks.dependencies).every(
      (dep) => dep.status === 'healthy',
    );

    if (!allHealthy) {
      checks.status = 'degraded';
    }

    return checks;
  }

  private async checkMongoDB(): Promise<{
    status: string;
    message?: string;
    latency?: number;
  }> {
    try {
      const start = Date.now();
      const state = this.connection.readyState;
      const latency = Date.now() - start;

      // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
      if (state === 1) {
        // Test with a simple ping
        await this.connection.db.admin().ping();
        return {
          status: 'healthy',
          latency: Date.now() - start,
        };
      } else {
        return {
          status: 'unhealthy',
          message: `Connection state: ${state}`,
        };
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        message: error.message || 'Connection failed',
      };
    }
  }

  private async checkCache(): Promise<{
    status: string;
    message?: string;
  }> {
    try {
      // Test cache with a simple get/set
      const testKey = 'health:check';
      await this.cacheManager.set(testKey, 'ok', 1000);
      const value = await this.cacheManager.get(testKey);
      await this.cacheManager.del(testKey);

      if (value === 'ok') {
        return {
          status: 'healthy',
        };
      } else {
        return {
          status: 'unhealthy',
          message: 'Cache read/write test failed',
        };
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        message: error.message || 'Cache check failed',
      };
    }
  }

  async getReady() {
    // Readiness check - verify that the service is ready to receive traffic
    // This should check critical dependencies (MongoDB, Redis)
    const checks = {
      status: 'ready',
      timestamp: new Date().toISOString(),
      service: 'nestjs-api',
      dependencies: {
        mongodb: await this.checkMongoDB(),
        cache: await this.checkCache(),
      },
    };

    // Service is ready only if all critical dependencies are healthy
    const allReady = Object.values(checks.dependencies).every(
      (dep) => dep.status === 'healthy',
    );

    if (!allReady) {
      checks.status = 'not_ready';
    }

    return checks;
  }

  getLive() {
    // Liveness check - verify that the service process is alive
    // This is a simple check that doesn't verify dependencies
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      service: 'nestjs-api',
      uptime: process.uptime(),
    };
  }
}
