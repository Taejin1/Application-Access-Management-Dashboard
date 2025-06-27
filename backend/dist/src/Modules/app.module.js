"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const Knex_1 = require("./Knex");
const nest_winston_1 = require("nest-winston");
const winston = require("winston");
const config_1 = require("@nestjs/config");
const configuration_1 = require("../Config/configuration");
const Auth_module_1 = require("./Auth/Auth.module");
const example_module_1 = require("./example.module");
const Groups_module_1 = require("./Groups/Groups.module");
const Roles_module_1 = require("./Roles/Roles.module");
const Scopes_module_1 = require("./Scopes/Scopes.module");
const Sites_module_1 = require("./Sites/Sites.module");
const Studies_module_1 = require("./Studies/Studies.module");
const Users_module_1 = require("./Users/Users.module");
const Applications_module_1 = require("./Applications/Applications.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [configuration_1.default],
            }),
            Knex_1.KnexModule.create(),
            nest_winston_1.WinstonModule.forRoot({
                transports: [
                    new winston.transports.Console({
                        format: winston.format.combine(winston.format.timestamp(), winston.format.errors({ stack: true }), winston.format.prettyPrint(), winston.format.splat(), winston.format.json()),
                    }),
                ],
            }),
            Auth_module_1.AuthModule,
            Groups_module_1.GroupsModule,
            Roles_module_1.RolesModule,
            Scopes_module_1.ScopesModule,
            Sites_module_1.SitesModule,
            Studies_module_1.StudiesModule,
            Users_module_1.UsersModule,
            Applications_module_1.ApplicationsModule,
            example_module_1.ExampleModule,
        ],
        controllers: [],
        providers: [],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map