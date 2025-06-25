import { Controller, Get, Param, Query } from '@nestjs/common';
import { GroupsService } from 'src/Services/Groups/Groups.service';

@Controller('/auth/groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Get()
  async getAllGroups(@Query() query: any): Promise<any[]> {
    return this.groupsService.getAllGroups(query);
  }

  @Get(':groupId/users')
  async getUsersByGroupId(@Param('groupId') groupId: string): Promise<any[]> {
    return this.groupsService.getUsersByGroupId(groupId);
  }
}
