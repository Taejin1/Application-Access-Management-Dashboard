import { Module } from '@nestjs/common';
import { KnexModule } from './Knex';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { ConfigModule } from '@nestjs/config';
import configuration from 'src/Config/configuration';
import { AuthModule } from './Auth/Auth.module';
import { ExampleModule } from './example.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    KnexModule.create(),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.errors({ stack: true }),
            winston.format.prettyPrint(),
            winston.format.splat(),
            winston.format.json(),
          ),
        }),
      ],
    }),
    AuthModule,
    ExampleModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
