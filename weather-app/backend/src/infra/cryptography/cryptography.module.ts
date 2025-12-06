import { Module } from '@nestjs/common';
import { Encrypter } from '@/domain/user/cryptography/encrypter';
import { Hasher } from '@/domain/user/cryptography/hasher';
import { BcryptHasher } from '@/infra/cryptography/bcrypt-hasher';
import { JwtEncrypter } from '@/infra/cryptography/jwt-encrypter';

@Module({
  providers: [
    { provide: Hasher, useClass: BcryptHasher },
    { provide: Encrypter, useClass: JwtEncrypter },
  ],
  exports: [Hasher, Encrypter],
})
export class CryptographyModule {}
