"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbConfigSchema = void 0;
const Joi = require("joi");
exports.dbConfigSchema = Joi.object({
    database: Joi.string().required(),
    host: Joi.string().required(),
    password: Joi.string().required(),
    port: Joi.number().required(),
    user: Joi.string().required(),
    ssl: Joi.object({
        ca: Joi.optional(),
        cert: Joi.optional(),
        key: Joi.optional(),
    }).optional(),
});
//# sourceMappingURL=dbconfig.schema.js.map