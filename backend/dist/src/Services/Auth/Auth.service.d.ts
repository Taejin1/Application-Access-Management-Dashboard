import { IUserWithMetadata } from 'src/Models/User/User.model';
import { UsersService } from '../Users/Users.service';
export declare class AuthService {
    private readonly userService;
    constructor(userService: UsersService);
    findUser(token: string): Promise<IUserWithMetadata | null>;
}
