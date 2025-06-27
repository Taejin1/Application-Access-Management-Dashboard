"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectionFactory = void 0;
const constants_1 = require("./constants");
const knex_service_1 = require("./knex.service");
exports.connectionFactory = [
    {
        provide: constants_1.KNEX_CONNECTION,
        useFactory: async (knexService) => (knexService.getKnexConnection()),
        inject: [knex_service_1.KnexService],
    },
    {
        provide: constants_1.USER_KNEX_CONNECTION,
        useFactory: async (knexService) => knexService.getKnexConnection(),
        inject: [knex_service_1.KnexService],
    },
];
//# sourceMappingURL=connection.provider.js.map