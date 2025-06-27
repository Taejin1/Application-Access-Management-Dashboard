import { Injectable } from '@nestjs/common';
import { ApplicationsClient } from 'src/Clients/Applications/Applications.client';

@Injectable()
export class ApplicationsService {
  constructor(private readonly appClient: ApplicationsClient) {}

  async getAllApplications(): Promise<{ id: string; name: string }[]> {
    return this.appClient.getAllApplications();
  }
}
