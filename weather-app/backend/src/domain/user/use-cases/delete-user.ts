import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either/either';
import { UserRepository } from '@/domain/user/repositories/user-repository';
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error';

interface DeleteUserUseCaseRequest {
  userId: string;
}

type DeleteUserUseCaseResponse = Either<ResourceNotFoundError, null>;

@Injectable()
export class DeleteUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute({
    userId,
  }: DeleteUserUseCaseRequest): Promise<DeleteUserUseCaseResponse> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('User'));
    }

    await this.userRepository.delete(userId);

    return right(null);
  }
}
