import { Inject, Injectable } from '@nestjs/common';
import { Knex } from 'knex';
import { KNEX_CONNECTION } from 'src/Modules/Knex/constants';

@Injectable()
export class ApplicationsClient {
  constructor(@Inject(KNEX_CONNECTION) private readonly knex: Knex) {}

  async getAllApplications(): Promise<{ id: string; name: string }[]> {
    return this.knex('zcc_application').select('id', 'name');
  }
}
