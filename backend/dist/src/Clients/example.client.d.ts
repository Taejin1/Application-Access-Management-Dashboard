import { Knex } from 'knex';
export declare class ExampleClient {
    private readonly knex;
    constructor(knex: Knex);
    get(): Promise<void>;
}
