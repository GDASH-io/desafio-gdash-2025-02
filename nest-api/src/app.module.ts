import { Module, Logger } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WeatherModule } from './weather/weather.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      cache: true,
    }),

    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const logger = new Logger('MongooseModule');
        const mongoUrl = configService.get<string>('MONGO_URL');

        if (!mongoUrl) {
          logger.error('❌ MONGO_URL não definida no ambiente');
          throw new Error('Variável MONGO_URL é obrigatória');
        }

        logger.log(`🔌 Conectando ao MongoDB...`);

        return {
          uri: mongoUrl,
          connectionFactory: (connection) => {
            connection.on('connected', () => {
              logger.log('✅ MongoDB conectado com sucesso');
            });

            connection.on('error', (error) => {
              logger.error(`❌ Erro na conexão MongoDB: ${error.message}`);
            });

            connection.on('disconnected', () => {
              logger.warn('⚠️ MongoDB desconectado');
            });

            return connection;
          },
          retryAttempts: 3,
          retryDelay: 1000,
        };
      },
    }),

    WeatherModule,
    AuthModule,
  ],
})
export class AppModule {
  private readonly logger = new Logger(AppModule.name);

  constructor() {
    this.logger.log('🚀 Aplicação inicializada');
  }
}