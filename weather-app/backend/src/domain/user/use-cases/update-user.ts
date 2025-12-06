import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either/either';
import { User } from '@/domain/user/entities/user';
import { UserRepository } from '@/domain/user/repositories/user-repository';
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error';
import { Hasher } from '@/domain/user/cryptography/hasher';

interface UpdateUserUseCaseRequest {
  userId: string;
  name?: string;
  email?: string;
  password?: string;
}

type UpdateUserUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    user: User;
  }
>;

@Injectable()
export class UpdateUserUseCase {
  constructor(
    private userRepository: UserRepository,
    private hasher: Hasher,
  ) {}

  async execute({
    userId,
    name,
    email,
    password,
  }: UpdateUserUseCaseRequest): Promise<UpdateUserUseCaseResponse> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('User'));
    }

    if (name) {
      user.name = name;
    }

    if (email) {
      user.email = email;
    }

    if (password) {
      const hashedPassword = await this.hasher.hash(password);
      user.password = hashedPassword;
    }

    await this.userRepository.save(user);

    return right({
      user,
    });
  }
}
