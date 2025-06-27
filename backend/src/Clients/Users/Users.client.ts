import { Knex } from 'knex';
import { Injectable, Inject } from '@nestjs/common';
import { USER_KNEX_CONNECTION } from 'src/Modules/Knex/constants';
import { IUser } from 'src/Models/User/User.model';

@Injectable()
export class UsersClient {
  constructor(@Inject(USER_KNEX_CONNECTION) private readonly knex: Knex) {}

  public async getUserByAzureId(azureId: string): Promise<IUser | null> {
    return this.knex('zcc_user')
      .select({
        id: 'id',
        azureId: 'azure_id',
        givenName: 'given_name',
        familyName: 'family_name',
        // uniqueName: 'unique_name',
        email: 'email',
        avatar: 'avatar_source'
      })
      .where('azure_id', azureId)
      .first();
  }

  async getAllUsers(query?: any): Promise<any[]> {
    return this.knex('zcc_user').select('*');
  }
  // async getCurrentUser(): Promise<any> {
  //   // Placeholder: implement auth context to get current user
  //   return {};
  // }
  async getUserById(userId: string): Promise<any> {
    return this.knex('zcc_user').where('id', userId).first();
  }

  async getUserAppRoleScopes(userId: string): Promise<any[]> {
  return [];
}

}