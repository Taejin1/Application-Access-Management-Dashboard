import { Controller, Get, Param, Query } from '@nestjs/common';
import { ScopesService } from 'src/Services/Scopes/Scopes.service';

@Controller('auth')
export class ScopesController {
  constructor(
      private readonly scopesService: ScopesService,
  ) {}

  @Get('scopes')
  async getAllScopes(@Query() query: any): Promise<any[]> {
    return this.scopesService.getAllScopes(query);
  }

  @Get('roles/:roleId/scopes')
  async getScopesByRoleId(@Param('roleId') roleId: string): Promise<any[]> {
    return this.scopesService.getScopesByRoleId(roleId);
  }
}