import { Controller, Get, Param, Query } from '@nestjs/common';
import { UsersService } from 'src/Services/Users/Users.service';

@Controller('/auth/users')
export class UsersController {
  constructor(
    private readonly userService: UsersService,
  ) {}

  @Get()
  async getAllUsers(@Query() query: any): Promise<any[]> {
    return this.userService.getAllUsers(query);
  }

  // @Get('me')
  // async getCurrentUser(): Promise<any> {
  //   return this.userService.getCurrentUser();
  // }

  @Get(':userId')
  async getUserById(@Param('userId') userId: string): Promise<any> {
    return this.userService.getUserById(userId);
  }

  @Get('azure/:azureId')
  async getUserByAzureId(@Param('azureId') azureId: string): Promise<any> {
    return this.userService.getUserByAzureId(azureId);
  }
}