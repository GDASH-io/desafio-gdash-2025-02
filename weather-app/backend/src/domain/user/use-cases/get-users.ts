import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either/either';
import { User } from '@/domain/user/entities/user';
import { UserRepository } from '@/domain/user/repositories/user-repository';

type GetUsersUseCaseResponse = Either<
  null,
  {
    users: User[];
  }
>;

@Injectable()
export class GetUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(): Promise<GetUsersUseCaseResponse> {
    const users = await this.userRepository.findMany();

    return right({
      users,
    });
  }
}
