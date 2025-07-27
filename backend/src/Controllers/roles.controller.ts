import { Controller, Get, Param, Query } from '@nestjs/common';
import { RolesService } from 'src/Services/Roles/Roles.service';

@Controller('auth/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  async getAllRoles(@Query() query: any): Promise<any[]> {
    return this.rolesService.getAllRoles(query);
  }

  @Get(':roleId/users')
  async getUsersByRoleId(@Param('roleId') roleId: string): Promise<any[]> {
    return this.rolesService.getUsersByRoleId(roleId);
  }
}
