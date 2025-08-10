import { Controller, Get, Param } from '@nestjs/common';
import { StudiesService } from 'src/Services/Studies/Studies.service';

@Controller('/auth/studies')
export class StudiesController {
  constructor(private readonly studiesService: StudiesService) {}
  @Get()
  async getAllStudies(): Promise<any[]> {
    return this.studiesService.getAllStudies();
  }

  @Get(':studyId/users')
  async getUsersByStudyId(@Param('studyId') studyId: string): Promise<any[]> {
    return this.studiesService.getUsersByStudyId(studyId);
  }
}
