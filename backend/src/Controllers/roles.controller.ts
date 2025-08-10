import { Controller, Get, Param } from '@nestjs/common';
import { RolesService } from 'src/Services/Roles/Roles.service';

@Controller('auth/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  async getAllRoles(): Promise<any[]> {
    return this.rolesService.getAllRoles();
  }

  @Get(':roleId/users')
  async getUsersByRoleId(@Param('roleId') roleId: string): Promise<any[]> {
    return this.rolesService.getUsersByRoleId(roleId);
  }
}
