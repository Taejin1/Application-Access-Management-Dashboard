import { Module } from '@nestjs/common';
import { KnexModule } from './Knex';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { ConfigModule } from '@nestjs/config';
import configuration from 'src/Config/configuration';
import { AuthModule } from './Auth/Auth.module';
import { ExampleModule } from './example.module';
import { GroupsModule } from './Groups/Groups.module';
import { RolesModule } from './Roles/Roles.module';
import { ScopesModule } from './Scopes/Scopes.module';
import { SitesModule } from './Sites/Sites.module';
import { StudiesModule } from './Studies/Studies.module';
import { UsersModule } from './Users/Users.module';
import { ApplicationsModule } from './Applications/Applications.module';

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
    GroupsModule,
    RolesModule,
    ScopesModule,
    SitesModule,
    StudiesModule,
    UsersModule,
    ApplicationsModule,
    ExampleModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
