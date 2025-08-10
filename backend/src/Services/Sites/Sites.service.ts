import { Injectable } from '@nestjs/common';
import { SitesClient } from 'src/Clients/Sites/Sites.client';

@Injectable()
export class SitesService {
  constructor(private readonly sitesClient: SitesClient) {}

  async getAllSites(): Promise<any[]> {
    return this.sitesClient.getAllSites();
  }
  async getUsersBySiteId(siteId: string): Promise<any[]> {
    return this.sitesClient.getUsersBySiteId(siteId);
  }
}
