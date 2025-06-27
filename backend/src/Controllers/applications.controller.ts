import { Controller, Get } from '@nestjs/common';
import { ApplicationsService } from 'src/Services/Applications/Applications.service';

@Controller('/auth/applications')
export class ApplicationsController {
  constructor(private readonly appService: ApplicationsService) {}

  @Get()
  async getAll(): Promise<{ id: string; name: string }[]> {
    return this.appService.getAllApplications();
  }
}
