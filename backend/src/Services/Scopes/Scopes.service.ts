import { Injectable } from '@nestjs/common';
import { ScopesClient } from 'src/Clients/Scopes/Scopes.client';

@Injectable()
export class ScopesService {
  constructor(private readonly scopesClient: ScopesClient) {}

  async getAllScopes(): Promise<any[]> {
    return this.scopesClient.getAllScopes();
  }
  async getScopesByRoleId(roleId: string): Promise<any[]> {
    return this.scopesClient.getScopesByRoleId(roleId);
  }
}
