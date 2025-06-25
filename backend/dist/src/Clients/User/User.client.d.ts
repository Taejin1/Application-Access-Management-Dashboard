import { Knex } from 'knex';
import { IUser } from 'src/Models/User/User.model';
export declare class UserClient {
    private readonly knex;
    constructor(knex: Knex);
    getUserByAzureId(azureId: string): Promise<IUser | null>;
}
