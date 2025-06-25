import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { UsersClient } from 'src/Clients/Users/Users.client';
import { UsersService } from 'src/Services/Users/Users.service';
import { UsersController } from 'src/Controllers/users.controller';

@Module({
  imports: [HttpModule],
  controllers: [UsersController],
  providers: [UsersService, UsersClient],
  exports: [UsersService],
})

export class UsersModule {}
