import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WorkerSecretGuard implements CanActivate {
  constructor(private cfg: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const secret = this.cfg.get<string>('WORKER_SECRET');
    // if no secret configured, allow (trusted network)
    if (!secret) return true;

    const req = context.switchToHttp().getRequest();
    const header = req.headers['x-worker-secret'] || req.headers['x-worker-token'];
    if (!header || header !== secret) {
      throw new UnauthorizedException('Invalid worker secret');
    }
    return true;
  }
}
