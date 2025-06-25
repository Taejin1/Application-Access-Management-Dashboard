import { Module } from '@nestjs/common';
import { ScopesService } from 'src/Services/Scopes/Scopes.service';
import { ScopesController } from 'src/Controllers/scopes.controller';
import { ScopesClient } from 'src/Clients/Scopes/Scopes.client';

@Module({
  controllers: [ScopesController],
  providers: [ScopesService, ScopesClient],
  exports: [ScopesService],
})
export class ScopesModule {}
