import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { IUserWithMetadata } from 'src/Models/User/User.model';
import { normalizeString } from 'src/Utils/string.util';
import { UsersClient } from 'src/Clients/Users/Users.client';

@Injectable()
export class UsersService {
  // Commenting out boiler plate code that uses only HttpService
  // constructor(
  //   private readonly httpService: HttpService,
  // ) {}

  constructor(
    private readonly usersClient: UsersClient,
    private readonly httpService: HttpService,
  ) {}

  public async getCurrentUser(token: string): Promise<IUserWithMetadata | null> {
    const baseurl = `${normalizeString(process.env.AUTH_BASE_API)}/users/me`;
    const resp = await this.httpService.axiosRef.get<IUserWithMetadata>(baseurl, {
      headers: {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        Authorization: `Bearer ${token}`,
      },
    });

    return resp.data || null;
  }

  async getAllUsers(query?: any): Promise<any[]> {
    return this.usersClient.getAllUsers(query);
  }

  async getAllUsersInfo(query?: any): Promise<any[]> {
    return this.usersClient.getAllUsersInfo(query);
  }

  // async getCurrentUser(): Promise<any> {
  //   return this.usersClient.getCurrentUser();
  // }
  async getUserById(userId: string): Promise<any> {
    return this.usersClient.getUserById(userId);
  }

  async getUserByAzureId(azureId: string): Promise<any> {
    return this.usersClient.getUserByAzureId(azureId);
  }

  async getUserAppRoleScopes(userId: string): Promise<any> {
    return this.usersClient.getUserAppRoleScopes(userId);
  }

  async getRolesStudiesSamples(userId: string): Promise<any[]> {
    return this.usersClient.getRolesStudiesSamples(userId);
  }

  async getUserDetails(userId: string): Promise<any> {
    return this.usersClient.getUserDetails(userId);
  }

  async getUserScopeAccess(userId: string): Promise<any> {
    return this.usersClient.getUserScopeAccess(userId);
  }

  async updateUserStatus(userId: string): Promise<any> {
    return this.usersClient.updateUserStatus(userId);
  }

  async updateUserGroups(userId: string, groups: string[]): Promise<any> {
    return this.usersClient.updateUserGroups(userId, groups);
  }

  async updateUserScopes(userId: string, scopeName: string, access: boolean): Promise<any> {
    return this.usersClient.updateUserScopes(userId, scopeName, access);
  }

  async updateUserSampleAccess(
    userId: string,
    studyId: string,
    samples: { biosample_id: string; is_readonly: boolean }[],
  ): Promise<void> {
    return this.usersClient.updateUserSampleAccess(userId, studyId, samples);
  }
}
