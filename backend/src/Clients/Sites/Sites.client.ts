import { Inject, Injectable } from "@nestjs/common";
import { Knex } from "knex";
import { KNEX_CONNECTION } from "src/Modules/Knex/constants";

@Injectable()
export class SitesClient {
constructor(
    @Inject(KNEX_CONNECTION) private readonly knex: Knex,
  ) {}

  async getAllSites(query?: any): Promise<any[]> {
    // No site table provided, returning empty array
    return [];
  }
  async getUsersBySiteId(siteId: string): Promise<any[]> {
    // No site table provided, returning empty array
    return [];
  }
}