import { Inject, Injectable } from '@nestjs/common';
import { Knex } from 'knex';
import { KNEX_CONNECTION } from 'src/Modules/Knex/constants';

@Injectable()
export class StudiesClient {
  constructor(@Inject(KNEX_CONNECTION) private readonly knex: Knex) {}

  async getAllStudies(): Promise<any[]> {
    return this.knex('zcc_study').select('id', 'name');
  }
  async getUsersByStudyId(): Promise<any[]> {
    // No user-study relationship provided, returning empty array
    return [];
  }
}
