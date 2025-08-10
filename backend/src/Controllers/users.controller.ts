import { Controller, Get, Put, Param, Body } from '@nestjs/common';
import { UsersService } from 'src/Services/Users/Users.service';

@Controller('/auth/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // gets a list of all users
  @Get()
  async getAllUsers(): Promise<any[]> {
    return this.usersService.getAllUsers();
  }

  // gets detailed info for all users
  @Get('allUsersInfo')
  async getAllUsersInfo(): Promise<any[]> {
    return this.usersService.getAllUsersInfo();
  }

  // gets a user by their internal user id
  @Get(':userId')
  async getUserById(@Param('userId') userId: string): Promise<any> {
    return this.usersService.getUserById(userId);
  }

  // gets detailed profile info for a specific user
  @Get(':userId/details')
  async getUserDetails(@Param('userId') userId: string): Promise<any> {
    return this.usersService.getUserDetails(userId);
  }

  // gets a user by their azure ad id
  @Get('azure/:azureId')
  async getUserByAzureId(@Param('azureId') azureId: string): Promise<any> {
    return this.usersService.getUserByAzureId(azureId);
  }

  // gets the app role scopes assigned to a user
  @Get(':userId/app-role-scopes')
  async getAppRoleScopes(@Param('userId') userId: string): Promise<any[]> {
    return this.usersService.getUserAppRoleScopes(userId);
  }

  // gets all roles, studies, and samples for a user
  @Get(':userId/roles-studies-samples')
  async getRolesStudiesSamples(@Param('userId') userId: string): Promise<any[]> {
    return this.usersService.getRolesStudiesSamples(userId);
  }

  // gets the scope access permissions for a user
  @Get(':userId/scope-access')
  async getUserScopeAccess(@Param('userId') userId: string): Promise<any[]> {
    return this.usersService.getUserScopeAccess(userId);
  }

  // updates a user status
  @Put(':userId/status')
  async updateUserStatus(@Param('userId') userId: string): Promise<any> {
    return this.usersService.updateUserStatus(userId);
  }

  // updates the groups assigned to a user
  @Put(':userId/groups')
  async updateUserGroups(
    @Param('userId') userId: string,
    @Body('groups') groups: string[],
  ): Promise<any> {
    return this.usersService.updateUserGroups(userId, groups);
  }

  // updates access for a specific scope for a user
  @Put(':userId/scopes/:scopeName')
  async updateUserScopes(
    @Param('userId') userId: string,
    @Param('scopeName') scopeName: string,
    @Body('access') access: boolean,
  ): Promise<any> {
    return this.usersService.updateUserScopes(userId, scopeName, access);
  }

  // updates sample-level access for a given study for a user
  @Put(':userId/sample-access')
  async updateUserSampleAccess(
    @Param('userId') userId: string,
    @Body() body: { study_id: string; samples: { biosample_id: string; is_readonly: boolean }[] },
  ): Promise<any> {
    await this.usersService.updateUserSampleAccess(userId, body.study_id, body.samples);
    return { message: 'sample access updated' };
  }
}
