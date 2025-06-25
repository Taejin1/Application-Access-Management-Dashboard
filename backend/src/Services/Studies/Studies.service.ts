import { Injectable } from "@nestjs/common";
import { StudiesClient } from "src/Clients/Studies/Studies.client";

@Injectable()
export class StudiesService {
  constructor(
    private readonly studiesClient: StudiesClient,
  ) {}

  // STUDIES
  async getAllStudies(query?: any): Promise<any[]> {
    return this.studiesClient.getAllStudies(query);
  }
  async getUsersByStudyId(studyId: string): Promise<any[]> {
    return this.studiesClient.getUsersByStudyId(studyId);
  }

}