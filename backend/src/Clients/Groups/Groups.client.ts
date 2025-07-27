import { Inject, Injectable } from '@nestjs/common';
import { Knex } from 'knex';
import { KNEX_CONNECTION } from 'src/Modules/Knex/constants';

@Injectable()
export class GroupsClient {
  constructor(@Inject(KNEX_CONNECTION) private readonly knex: Knex) {}

  async getAllGroups(query?: any): Promise<any[]> {
    return this.knex('zcc_group').select('id', 'name');
  }

  async getUsersByGroupId(groupId: string): Promise<any[]> {
    return this.knex('zcc_user')
      .join('zcc_user_group_xref', 'zcc_user.id', 'zcc_user_group_xref.user_id')
      .where('zcc_user_group_xref.group_id', groupId)
      .select('zcc_user.*');
  }

  async getGroupsByUserId(userId: string): Promise<{ id: string; name: string }[]> {
    return this.knex('zcc_group')
      .join('zcc_user_group_xref', 'zcc_group.id', 'zcc_user_group_xref.group_id')
      .where('zcc_user_group_xref.user_id', userId)
      .select('zcc_group.id', 'zcc_group.name');
  }
}
