import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { IUserWithMetadata } from 'src/Models/User/User.model';
import { normalizeString } from 'src/Utils/string.util';
import { UsersClient } from 'src/Clients/Users/Users.client';

@Injectable()
export class UsersService {
  // Constructor injects the UsersClient and Http for making API calls
  constructor(
    private readonly usersClient: UsersClient,
    private readonly httpService: HttpService,
  ) {}

  // Fetches the currently authenticated user details using a bearer token
  public async getCurrentUser(token: string): Promise<IUserWithMetadata | null> {
    const baseurl = `${normalizeString(process.env.AUTH_BASE_API)}/users/me`;
    const resp = await this.httpService.axiosRef.get<IUserWithMetadata>(baseurl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return resp.data || null;
  }

  // gets a list of all users
  async getAllUsers(): Promise<any[]> {
    return this.usersClient.getAllUsers();
  }

  // gets detailed info for all users
  async getAllUsersInfo(): Promise<any[]> {
    return this.usersClient.getAllUsersInfo();
  }

  // gets user information by their internal user ID
  async getUserById(userId: string): Promise<any> {
    return this.usersClient.getUserById(userId);
  }

  // gets user information using their Azure AD ID
  async getUserByAzureId(azureId: string): Promise<any> {
    return this.usersClient.getUserByAzureId(azureId);
  }

  // gets the application role scopes assigned to a user
  async getUserAppRoleScopes(userId: string): Promise<any> {
    return this.usersClient.getUserAppRoleScopes(userId);
  }

  // gets the roles, studies, and associated samples for a user
  async getRolesStudiesSamples(userId: string): Promise<any[]> {
    return this.usersClient.getRolesStudiesSamples(userId);
  }

  // gets detailed profile information for a user
  async getUserDetails(userId: string): Promise<any> {
    return this.usersClient.getUserDetails(userId);
  }

  // gets the scope access permissions for a user
  async getUserScopeAccess(userId: string): Promise<any> {
    return this.usersClient.getUserScopeAccess(userId);
  }

  // updates a user status
  async updateUserStatus(userId: string): Promise<any> {
    return this.usersClient.updateUserStatus(userId);
  }

  // updates the groups a user belongs to
  async updateUserGroups(userId: string, groups: string[]): Promise<any> {
    return this.usersClient.updateUserGroups(userId, groups);
  }

  // updates access permissions for a specific scope for a user
  async updateUserScopes(userId: string, scopeName: string, access: boolean): Promise<any> {
    return this.usersClient.updateUserScopes(userId, scopeName, access);
  }

  // updates sample-level access permissions for a given study and user
  async updateUserSampleAccess(
    userId: string,
    studyId: string,
    samples: { biosample_id: string; is_readonly: boolean }[],
  ): Promise<void> {
    return this.usersClient.updateUserSampleAccess(userId, studyId, samples);
  }
}
