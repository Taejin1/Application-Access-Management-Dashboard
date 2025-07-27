import { Controller, Get, Put, Param, Query, Body } from '@nestjs/common';
import { UsersService } from 'src/Services/Users/Users.service';

@Controller('/auth/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getAllUsers(@Query() query: any): Promise<any[]> {
    return this.usersService.getAllUsers(query);
  }

  // @Get('me')
  // async getCurrentUser(): Promise<any> {
  //   return this.userService.getCurrentUser();
  // }

  @Get('allUsersInfo')
  async getAllUsersInfo(@Query() query: any): Promise<any[]> {
    return this.usersService.getAllUsersInfo(query);
  }

  @Get(':userId')
  async getUserById(@Param('userId') userId: string): Promise<any> {
    return this.usersService.getUserById(userId);
  }

  @Get(':userId/details')
  async getUserDetails(@Param('userId') userId: string): Promise<any> {
    return this.usersService.getUserDetails(userId);
  }

  @Get('azure/:azureId')
  async getUserByAzureId(@Param('azureId') azureId: string): Promise<any> {
    return this.usersService.getUserByAzureId(azureId);
  }

  @Get(':userId/app-role-scopes')
  async getAppRoleScopes(@Param('userId') userId: string): Promise<any[]> {
    return this.usersService.getUserAppRoleScopes(userId);
  }

  @Get(':userId/roles-studies-samples')
  async getRolesStudiesSamples(@Param('userId') userId: string): Promise<any[]> {
    return this.usersService.getRolesStudiesSamples(userId);
  }

  @Get(':userId/scope-access')
  async getUserScopeAccess(@Param('userId') userId: string): Promise<any[]> {
    return this.usersService.getUserScopeAccess(userId);
  }

  @Put(':userId/status')
  async updateUserStatus(@Param('userId') userId: string): Promise<any> {
    return this.usersService.updateUserStatus(userId);
  }

  @Put(':userId/groups')
  async updateUserGroups(
    @Param('userId') userId: string,
    @Body('groups') groups: string[],
  ): Promise<any> {
    return this.usersService.updateUserGroups(userId, groups);
  }

  @Put(':userId/scopes/:scopeName')
  async updateUserScopes(
    @Param('userId') userId: string,
    @Param('scopeName') scopeName: string,
    @Body('access') access: boolean,
  ): Promise<any> {
    return this.usersService.updateUserScopes(userId, scopeName, access);
  }

  @Put(':userId/sample-access')
  async updateUserSampleAccess(
    @Param('userId') userId: string,
    @Body() body: { study_id: string; samples: { biosample_id: string; is_readonly: boolean }[] },
  ): Promise<any> {
    await this.usersService.updateUserSampleAccess(userId, body.study_id, body.samples);
    return { message: 'Sample access updated' };
  }
}
