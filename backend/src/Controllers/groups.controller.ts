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

  @Get('user/:userId')
  async getGroupsByUser(@Param('userId') userId: string): Promise<{ id: string; name: string }[]> {
    return this.groupsService.getGroupsByUserId(userId);
  }

}
