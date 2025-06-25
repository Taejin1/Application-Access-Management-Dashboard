import { Module } from '@nestjs/common';
import { GroupsService } from 'src/Services/Groups/Groups.service';
import { GroupsClient } from 'src/Clients/Groups/Groups.client';
import { GroupsController } from 'src/Controllers/groups.controller';


@Module({
  controllers: [GroupsController],
  providers: [GroupsService, GroupsClient],
  exports: [GroupsService],
})
export class GroupsModule {}
