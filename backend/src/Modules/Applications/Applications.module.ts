import { Module } from '@nestjs/common';
import { ApplicationsService } from 'src/Services/Applications/Applications.service';
import { ApplicationsController } from 'src/Controllers/applications.controller';
import { ApplicationsClient } from 'src/Clients/Applications/Applications.client';


@Module({
  controllers: [ApplicationsController],
  providers: [ApplicationsService, ApplicationsClient],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
