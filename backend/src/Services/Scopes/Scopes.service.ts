import { Injectable } from "@nestjs/common";
import { ScopesClient } from "src/Clients/Scopes/Scopes.client";

@Injectable()
export class ScopesService {
  constructor(
    private readonly scopesClient: ScopesClient,
  ) {}

  async getAllScopes(query?: any): Promise<any[]> {
    return this.scopesClient.getAllScopes(query);
  }
  async getScopesByRoleId(roleId: string): Promise<any[]> {
    return this.scopesClient.getScopesByRoleId(roleId);
  }

}