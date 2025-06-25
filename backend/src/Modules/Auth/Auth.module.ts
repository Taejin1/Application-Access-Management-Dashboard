import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from 'src/Services/Auth/Auth.service';
import { HttpModule } from '@nestjs/axios';
import { HTTPBearerStrategy } from 'src/Services/Auth/Strategies/HTTPBearer.strategy';
import { UsersModule } from '../Users/Users.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: ['http-bearer'] }),
    UsersModule,
    HttpModule,
  ],
  providers: [HTTPBearerStrategy, AuthService],
  exports: [PassportModule, AuthService],
})
export class AuthModule {}
