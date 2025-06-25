import { Knex } from 'knex';
import { Injectable, Inject } from '@nestjs/common';
import { USER_KNEX_CONNECTION } from 'src/Modules/Knex/constants';
import { IUser } from 'src/Models/User/User.model';

@Injectable()
export class UserClient {
  constructor(@Inject(USER_KNEX_CONNECTION) private readonly knex: Knex) {}

  public async getUserByAzureId(azureId: string): Promise<IUser | null> {
    return this.knex('zcc_users')
      .select({
        id: 'id',
        azureId: 'azureId',
        givenName: 'given_name',
        familyName: 'family_name',
        uniqueName: 'unique_name',
        email: 'unique_name',
        avatar: 'avatar'
      })
      .where('azureId', azureId)
      .first();
  }
}