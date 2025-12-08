import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest()
    const h = req.headers['authorization'] as string
    const token = h && h.startsWith('Bearer ') ? h.slice(7) : ''
    if (!token) throw new UnauthorizedException()
    try {
      req.user = this.jwt.verify(token, { secret: process.env.JWT_SECRET || 'secret' })
      return true
    } catch (e) {
      throw new UnauthorizedException()
    }
  }
}

