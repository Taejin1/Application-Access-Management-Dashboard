"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var KnexModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnexModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const knexfile_1 = require("../../../knexfile");
const connection_provider_1 = require("./connection.provider");
const constants_1 = require("./constants");
const knex_provider_1 = require("./knex.provider");
const knex_service_1 = require("./knex.service");
let KnexModule = KnexModule_1 = class KnexModule {
    static create() {
        return this.register([
            {
                ...knexfile_1.knexConnectionConfig,
                pool: {
                    min: 10,
                    max: 40,
                },
            },
        ], [
            constants_1.KNEX_OPTIONS,
        ]);
    }
    static register(options, constants) {
        return {
            module: KnexModule_1,
            providers: (0, knex_provider_1.createKnexProviders)(options, constants),
        };
    }
    static registerAsync(options) {
        return {
            module: KnexModule_1,
            providers: [...this.createProviders(options)],
        };
    }
    static createProviders(options) {
        if (options.useExisting || options.useFactory) {
            return [this.createOptionsProvider(options)];
        }
        return [
            this.createOptionsProvider(options),
            {
                provide: options.useClass,
                useClass: options.useClass,
            },
        ];
    }
    static createOptionsProvider(options) {
        if (options.useFactory) {
            return {
                provide: constants_1.KNEX_OPTIONS,
                useFactory: options.useFactory,
                inject: options.inject || [],
            };
        }
        return {
            provide: constants_1.KNEX_OPTIONS,
            useFactory: async (optionsFactory) => (optionsFactory.createNestjsKnexOptions()),
            inject: [options.useExisting || options.useClass],
        };
    }
};
exports.KnexModule = KnexModule;
exports.KnexModule = KnexModule = KnexModule_1 = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        providers: [knex_service_1.KnexService, ...connection_provider_1.connectionFactory],
        exports: [knex_service_1.KnexService, ...connection_provider_1.connectionFactory],
    })
], KnexModule);
//# sourceMappingURL=Knex.module.js.map