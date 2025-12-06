import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either/either';
import { User } from '@/domain/user/entities/user';
import { UserRepository } from '@/domain/user/repositories/user-repository';
import { Hasher } from '@/domain/user/cryptography/hasher';
import { UserAlreadyExistsError } from '@/domain/user/errors/user-already-exists-error';

interface RegisterUserUseCaseRequest {
  name: string;
  email: string;
  password: string;
}

type RegisterUserUseCaseResponse = Either<
  UserAlreadyExistsError,
  {
    user: User;
  }
>;

@Injectable()
export class RegisterUserUseCase {
  constructor(
    private userRepository: UserRepository,
    private hasher: Hasher,
  ) {}

  async execute({
    name,
    email,
    password,
  }: RegisterUserUseCaseRequest): Promise<RegisterUserUseCaseResponse> {
    const userWithSameEmail = await this.userRepository.findByEmail(email);

    if (userWithSameEmail) {
      return left(new UserAlreadyExistsError(email));
    }

    const hashedPassword = await this.hasher.hash(password);

    const user = User.create({
      name,
      email,
      password: hashedPassword,
      createdAt: new Date(),
    });

    await this.userRepository.create(user);

    return right({
      user,
    });
  }
}
