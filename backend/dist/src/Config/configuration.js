"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const string_util_1 = require("../Utils/string.util");
exports.default = () => ({
    database: {
        connection: {
            host: (0, string_util_1.normalizeString)(process.env.DB_HOST),
            port: (0, string_util_1.normalizeString)(process.env.DB_PORT),
            user: (0, string_util_1.normalizeString)(process.env.DB_USER),
            password: (0, string_util_1.normalizeString)(process.env.DB_PASSWORD),
            database: (0, string_util_1.normalizeString)(process.env.DB_NAME),
        },
    },
    auth: {
        ad: {
            credentials: {
                tenantID: (0, string_util_1.normalizeString)(process.env.AUTH_AD_TENANT_ID),
                clientID: (0, string_util_1.normalizeString)(process.env.AUTH_AD_CLIENT_ID),
            },
            metadata: {
                sts: process.env.AUTH_AD_METADATA_STS,
                authority: process.env.AUTH_AD_METADATA_AUTHORITY,
                discovery: process.env.AUTH_AD_METADATA_DISCOVERY,
                version: process.env.AUTH_AD_METADATA_VERSION,
            },
            settings: {
                validateIssuer: true,
                passReqToCallback: false,
                loggingLevel: 'error',
                loggingNoPII: true,
            },
        },
    },
});
//# sourceMappingURL=configuration.js.map