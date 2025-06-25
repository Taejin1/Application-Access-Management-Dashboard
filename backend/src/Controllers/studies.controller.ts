import { Controller, Get, Param, Query } from '@nestjs/common';
import { StudiesService } from 'src/Services/Studies/Studies.service';

@Controller('/auth/studies')
export class StudiesController {
  constructor(
    private readonly studiesService: StudiesService,
  ) {}
  @Get()
  async getAllStudies(@Query() query: any): Promise<any[]> {
    return this.studiesService.getAllStudies(query);
  }

  @Get(':studyId/users')
  async getUsersByStudyId(@Param('studyId') studyId: string): Promise<any[]> {
    return this.studiesService.getUsersByStudyId(studyId);
  }
}