import { AuthService } from '../Auth.service';
declare const HTTPBearerStrategy_base: new (...args: any[]) => any;
export declare class HTTPBearerStrategy extends HTTPBearerStrategy_base {
    private authService;
    constructor(authService: AuthService);
    validate(token: string): Promise<any>;
}
export {};
