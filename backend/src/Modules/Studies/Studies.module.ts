import { Module } from '@nestjs/common';
import { StudiesService } from 'src/Services/Studies/Studies.service';
import { StudiesController } from 'src/Controllers/studies.controller';
import { StudiesClient } from 'src/Clients/Studies/Studies.client';

@Module({
  controllers: [StudiesController],
  providers: [StudiesService, StudiesClient],
  exports: [StudiesService],
})
export class StudiesModule {}
