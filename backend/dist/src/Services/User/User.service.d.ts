import { HttpService } from '@nestjs/axios';
import { IUserWithMetadata } from 'src/Models/User/User.model';
export declare class UserService {
    private readonly httpService;
    constructor(httpService: HttpService);
    getCurrentUser(token: string): Promise<IUserWithMetadata | null>;
}
