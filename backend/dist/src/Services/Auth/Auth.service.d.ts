import { IUserWithMetadata } from 'src/Models/User/User.model';
import { UserService } from '../User/User.service';
export declare class AuthService {
    private readonly userService;
    constructor(userService: UserService);
    findUser(token: string): Promise<IUserWithMetadata | null>;
}
