import { AxiosInstance } from 'axios';

export interface IApplication {
  id: string;
  name: string;
}

export interface IApplicationsClient {
  getAllApplications(): Promise<IApplication[]>;
}

export function createApplicationsClient(instance: AxiosInstance): IApplicationsClient {
  async function getAllApplications(): Promise<IApplication[]> {
    const response = await instance.get('/auth/applications');
    return response.data;
  }

  return {
    getAllApplications,
  };
}
