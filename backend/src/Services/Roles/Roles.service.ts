import { Injectable } from '@nestjs/common';
import { RolesClient } from 'src/Clients/Roles/Roles.client';

@Injectable()
export class RolesService {
  constructor(private readonly rolesClient: RolesClient) {}
  async getAllRoles(): Promise<any[]> {
    return this.rolesClient.getAllRoles();
  }
  async getUsersByRoleId(roleId: string): Promise<any[]> {
    return this.rolesClient.getUsersByRoleId(roleId);
  }
}
