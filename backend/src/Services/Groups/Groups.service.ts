import { Injectable } from '@nestjs/common';
import { GroupsClient } from 'src/Clients/Groups/Groups.client';

@Injectable()
export class GroupsService {
  constructor(private readonly groupsClient: GroupsClient) {}

  async getAllGroups(query?: any): Promise<any[]> {
    return this.groupsClient.getAllGroups(query);
  }

  async getUsersByGroupId(groupId: string): Promise<any[]> {
    return this.groupsClient.getUsersByGroupId(groupId);
  }
}
