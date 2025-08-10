import { Controller, Get, Param } from '@nestjs/common';
import { SitesService } from 'src/Services/Sites/Sites.service';

@Controller('/auth/sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Get()
  async getAllSites(): Promise<any[]> {
    return this.sitesService.getAllSites();
  }

  @Get(':siteId/users')
  async getUsersBySiteId(@Param('siteId') siteId: string): Promise<any[]> {
    return this.sitesService.getUsersBySiteId(siteId);
  }
}
