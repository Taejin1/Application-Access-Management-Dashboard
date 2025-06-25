import { Knex } from 'knex';
interface IKnexService {
    getKnexConnection(): Knex;
}
export declare class KnexService implements IKnexService {
    private knexOptions;
    private readonly logger;
    private connection;
    constructor(knexOptions: Knex.Config);
    getKnexConnection(): Knex;
}
export {};
