"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const knexfile_1 = require("./knexfile");
const string_util_1 = require("./src/Utils/string.util");
const migrationsConfig = {
    ...knexfile_1.knexConnectionConfig,
    connection: typeof knexfile_1.knexConnectionConfig.connection === 'object'
        ? {
            ...knexfile_1.knexConnectionConfig.connection,
            user: process.env.DB_MIGRATION_USER
                ? (0, string_util_1.normalizeString)(process.env.DB_MIGRATION_USER)
                : knexfile_1.knexConnectionConfig.connection.user,
            password: process.env.DB_MIGRATION_PASSWORD
                ? (0, string_util_1.normalizeString)(process.env.DB_MIGRATION_PASSWORD)
                : knexfile_1.knexConnectionConfig.connection.password,
        }
        : knexfile_1.knexConnectionConfig.connection,
};
exports.default = migrationsConfig;
//# sourceMappingURL=migrationsKnexfile.js.map