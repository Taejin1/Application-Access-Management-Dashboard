import { Controller, Get, Param } from '@nestjs/common';
import { ScopesService } from 'src/Services/Scopes/Scopes.service';

@Controller('auth')
export class ScopesController {
  constructor(private readonly scopesService: ScopesService) {}

  @Get('scopes')
  async getAllScopes(): Promise<any[]> {
    return this.scopesService.getAllScopes();
  }

  @Get('roles/:roleId/scopes')
  async getScopesByRoleId(@Param('roleId') roleId: string): Promise<any[]> {
    return this.scopesService.getScopesByRoleId(roleId);
  }
}
