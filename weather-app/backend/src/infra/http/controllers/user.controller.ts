import {
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Put,
  Request,
  UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { Public } from '@/infra/auth/public.decorator';
import { RegisterUserUseCase } from '@/domain/user/use-cases/register-user';
import { GetUsersUseCase } from '@/domain/user/use-cases/get-users';
import { GetUserByIdUseCase } from '@/domain/user/use-cases/get-user-by-id';
import { UpdateUserUseCase } from '@/domain/user/use-cases/update-user';
import { DeleteUserUseCase } from '@/domain/user/use-cases/delete-user';
import { UserAlreadyExistsError } from '@/domain/user/errors/user-already-exists-error';
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error';
import { UserPresenter } from '@/infra/http/presenters/user-presenter';
import {
  registerUserBodySchema,
  updateUserBodySchema,
} from '@/infra/http/schemas/user.schema';
import type {
  RegisterUserBodySchema,
  UpdateUserBodySchema,
} from '@/infra/http/schemas/user.schema';

@Controller('/users')
export class UserController {
  constructor(
    private registerUser: RegisterUserUseCase,
    private getUsers: GetUsersUseCase,
    private getUserById: GetUserByIdUseCase,
    private updateUser: UpdateUserUseCase,
    private deleteUser: DeleteUserUseCase,
  ) {}

  @Post()
  @Public()
  @UsePipes(new ZodValidationPipe(registerUserBodySchema))
  async register(@Body() body: RegisterUserBodySchema) {
    const { name, email, password } = body;

    const result = await this.registerUser.execute({
      name,
      email,
      password,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof UserAlreadyExistsError) {
        throw new ConflictException(error.message);
      }

      throw new ConflictException();
    }

    const { user } = result.value;

    return {
      user: UserPresenter.toHTTP(user),
    };
  }

  @Get()
  async list() {
    const result = await this.getUsers.execute();

    if (result.isLeft()) {
      throw new Error('Failed to fetch users');
    }

    const { users } = result.value;

    return {
      users: users.map((user) => UserPresenter.toHTTP(user)),
    };
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    const result = await this.getUserById.execute({ userId: id });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ResourceNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw new NotFoundException();
    }

    const { user } = result.value;

    return {
      user: UserPresenter.toHTTP(user),
    };
  }

  @Put(':id')
  @UsePipes(new ZodValidationPipe(updateUserBodySchema))
  async update(
    @Param('id') id: string,
    @Body() body: UpdateUserBodySchema,
    @Request() req: any,
  ) {
    const loggedUserId = req.user.sub;

    if (id !== loggedUserId) {
      throw new ForbiddenException(
        'You do not have permission to edit this user.',
      );
    }

    const result = await this.updateUser.execute({
      userId: id,
      ...body,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ResourceNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw new NotFoundException();
    }

    const { user } = result.value;

    return {
      user: UserPresenter.toHTTP(user),
    };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @Request() req: any) {
    const loggedUserId = req.user.sub;

    if (id !== loggedUserId) {
      throw new ForbiddenException(
        'You do not have permission to delete this user.',
      );
    }

    const result = await this.deleteUser.execute({ userId: id });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ResourceNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw new NotFoundException();
    }
  }
}
