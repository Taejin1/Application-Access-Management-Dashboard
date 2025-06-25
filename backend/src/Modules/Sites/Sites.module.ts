import { Module } from '@nestjs/common';
import { SitesService } from 'src/Services/Sites/Sites.service'; 
import { SitesClient } from 'src/Clients/Sites/Sites.client';
import { SitesController } from 'src/Controllers/sites.controller';

@Module({
  controllers: [SitesController],
  providers: [SitesService, SitesClient],
  exports: [SitesService],
})
export class SitesModule {}
