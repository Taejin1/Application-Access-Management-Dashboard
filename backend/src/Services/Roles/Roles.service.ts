import { Injectable } from "@nestjs/common";
import { RolesClient } from "src/Clients/Roles/Roles.client";

@Injectable()
export class RolesService {
  constructor(
    private readonly rolesClient: RolesClient,
  ) {}
  async getAllRoles(query?: any): Promise<any[]> {
    return this.rolesClient.getAllRoles(query);
  }
  async getUsersByRoleId(roleId: string): Promise<any[]> {
    return this.rolesClient.getUsersByRoleId(roleId);
  }

}