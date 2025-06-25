import { Knex } from 'knex';
import { KnexService } from './knex.service';
export declare const connectionFactory: {
    provide: string;
    useFactory: (knexService: KnexService) => Promise<Knex>;
    inject: (typeof KnexService)[];
}[];
