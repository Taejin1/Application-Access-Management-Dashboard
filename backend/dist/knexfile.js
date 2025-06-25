"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knexConnectionConfig = void 0;
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const dbconfig_schema_1 = require("./dbconfig.schema");
const string_util_1 = require("./src/Utils/string.util");
dotenv.config();
function getDefaultConnectionConfiguration() {
    const config = {
        database: (0, string_util_1.normalizeString)(process.env.DB_NAME),
        host: (0, string_util_1.normalizeString)(process.env.DB_HOST),
        password: (0, string_util_1.normalizeString)(process.env.DB_PASSWORD),
        port: parseInt(process.env.DB_PORT, 10),
        user: (0, string_util_1.normalizeString)(process.env.DB_USERNAME),
        ...(process.env.DB_SSL_CA
            || process.env.DB_SSL_CERT
            || process.env.DB_SSL_KEY
            ? {
                ssl: {
                    ...(process.env.DB_SSL_CA
                        ? {
                            ca: fs.readFileSync(path.resolve(process.env.DB_SSL_CA)),
                        }
                        : {}),
                    ...(process.env.DB_SSL_CERT
                        ? {
                            cert: fs.readFileSync(path.resolve(__dirname, process.env.DB_SSL_CERT)),
                        }
                        : {}),
                    ...(process.env.DB_SSL_KEY
                        ? {
                            key: fs.readFileSync(path.resolve(__dirname, process.env.DB_SSL_KEY)),
                        }
                        : {}),
                },
            }
            : {}),
    };
    return config;
}
function getConnectionConfiguration() {
    const config = getDefaultConnectionConfiguration();
    const { error, value } = dbconfig_schema_1.dbConfigSchema.validate(config);
    if (error) {
        console.error(error);
        throw error;
    }
    return {
        connection: {
            database: value.database,
            host: value.host,
            password: value.password,
            port: value.port,
            user: value.user,
            ssl: value.ssl,
            typeCast(field, next) {
                if (field.type === 'TINY' && field.length === 1) {
                    const content = field.string();
                    return content === null ? content : content === '1';
                }
                return next();
            },
        },
    };
}
function knexConfig() {
    const connectionConfig = getConnectionConfiguration();
    return {
        client: 'mysql2',
        ...connectionConfig,
        migrations: {
            directory: 'database/migrations',
            tableName: 'knex_migrations',
            extension: 'ts',
        },
        seeds: {
            directory: 'database/seeds',
        },
    };
}
exports.knexConnectionConfig = knexConfig();
exports.default = exports.knexConnectionConfig;
//# sourceMappingURL=knexfile.js.map