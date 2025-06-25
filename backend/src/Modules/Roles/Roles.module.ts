import { Module } from '@nestjs/common';
import { RolesService } from 'src/Services/Roles/Roles.service';
import { RolesClient } from 'src/Clients/Roles/Roles.client';
import { RolesController } from 'src/Controllers/roles.controller';

@Module({
  controllers: [RolesController],
  providers: [RolesService, RolesClient],
  exports: [RolesService],
})
export class RolesModule {}
