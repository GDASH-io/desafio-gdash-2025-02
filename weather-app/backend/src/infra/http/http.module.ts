import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/infra/database/database.module';
import { CryptographyModule } from '@/infra/cryptography/cryptography.module';
import { AuthController } from '@/infra/http/controllers/auth.controller';
import { UserController } from '@/infra/http/controllers/user.controller';
import { WeatherController } from '@/infra/http/controllers/weather.controller';
import { PokemonController } from '@/infra/http/controllers/pokemon.controller';
import { RegisterUserUseCase } from '@/domain/user/use-cases/register-user';
import { AuthenticateUserUseCase } from '@/domain/user/use-cases/authenticate-user';
import { GetUsersUseCase } from '@/domain/user/use-cases/get-users';
import { GetUserByIdUseCase } from '@/domain/user/use-cases/get-user-by-id';
import { UpdateUserUseCase } from '@/domain/user/use-cases/update-user';
import { DeleteUserUseCase } from '@/domain/user/use-cases/delete-user';
import { CreateWeatherLogUseCase } from '@/domain/weather/use-cases/create-weather-log';
import { GetWeatherLogsUseCase } from '@/domain/weather/use-cases/get-weather-logs';
import { GenerateWeatherInsightsUseCase } from '@/domain/weather/use-cases/generate-weather-insights';
import { ExportWeatherService } from '@/infra/utils/export-weather.service';
import { PokemonService } from '@/infra/utils/pokemon.service';

@Module({
  imports: [DatabaseModule, CryptographyModule],
  controllers: [
    AuthController,
    UserController,
    WeatherController,
    PokemonController,
  ],
  providers: [
    RegisterUserUseCase,
    AuthenticateUserUseCase,
    GetUsersUseCase,
    GetUserByIdUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    CreateWeatherLogUseCase,
    GetWeatherLogsUseCase,
    GenerateWeatherInsightsUseCase,
    ExportWeatherService,
    PokemonService,
  ],
})
export class HttpModule {}
