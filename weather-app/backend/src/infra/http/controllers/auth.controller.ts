import {
  Body,
  Controller,
  Post,
  UnauthorizedException,
  UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { Public } from '@/infra/auth/public.decorator';
import { AuthenticateUserUseCase } from '@/domain/user/use-cases/authenticate-user';
import { InvalidCredentialsError } from '@/domain/user/errors/invalid-credentials-error';
import { authenticateBodySchema } from '@/infra/http/schemas/auth.schema';
import type { AuthenticateBodySchema } from '@/infra/http/schemas/auth.schema';

@Controller('/auth')
export class AuthController {
  constructor(private authenticateUser: AuthenticateUserUseCase) {}

  @Post('/login')
  @Public()
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async login(@Body() body: AuthenticateBodySchema) {
    const { email, password } = body;

    const result = await this.authenticateUser.execute({
      email,
      password,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof InvalidCredentialsError) {
        throw new UnauthorizedException(error.message);
      }

      throw new UnauthorizedException();
    }

    const { accessToken } = result.value;

    return {
      access_token: accessToken,
    };
  }
}
