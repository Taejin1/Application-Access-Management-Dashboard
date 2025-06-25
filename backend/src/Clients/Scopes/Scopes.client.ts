import { Inject, Injectable } from "@nestjs/common";
import { Knex } from "knex";
import { KNEX_CONNECTION } from "src/Modules/Knex/constants";

@Injectable()
export class ScopesClient {
  constructor(
    @Inject(KNEX_CONNECTION) private readonly knex: Knex,
  ) {}

  async getAllScopes(query?: any): Promise<any[]> {
    return this.knex('zcc_scope').select('id', 'application_id', 'name');
  }
  async getScopesByRoleId(roleId: string): Promise<any[]> {
    return this.knex('zcc_scope')
      .join('zcc_role_scope_xref', 'zcc_scope.id', 'zcc_role_scope_xref.scope_id')
      .where('zcc_role_scope_xref.role_id', roleId)
      .select('zcc_scope.*');
  }
}