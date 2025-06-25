import { Inject, Injectable } from "@nestjs/common";
import { Knex } from "knex";
import { KNEX_CONNECTION } from "src/Modules/Knex/constants";

@Injectable()
export class RolesClient {
    constructor(
        @Inject(KNEX_CONNECTION) private readonly knex: Knex,
  ) {}

  async getAllRoles(query?: any): Promise<any[]> {
    return this.knex('zcc_role').select('id', 'name', 'application_id');
  }
  async getUsersByRoleId(roleId: string): Promise<any[]> {
    return this.knex('zcc_user')
      .join('zcc_user_role_xref', 'zcc_user.id', 'zcc_user_role_xref.user_id')
      .where('zcc_user_role_xref.role_id', roleId)
      .select('zcc_user.*');
  }

}