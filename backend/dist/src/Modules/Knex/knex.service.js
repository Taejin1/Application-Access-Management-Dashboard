"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnexService = void 0;
const common_1 = require("@nestjs/common");
const knex_1 = require("knex");
const constants_1 = require("./constants");
let KnexService = class KnexService {
    knexOptions;
    logger;
    connection;
    constructor(knexOptions) {
        this.knexOptions = knexOptions;
        this.logger = new common_1.Logger('KnexService');
        this.logger.log('Setting up Knex Service');
    }
    getKnexConnection() {
        if (!this.connection) {
            this.connection = new knex_1.knex(this.knexOptions);
        }
        return this.connection;
    }
};
exports.KnexService = KnexService;
exports.KnexService = KnexService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(constants_1.KNEX_OPTIONS)),
    __metadata("design:paramtypes", [Object])
], KnexService);
//# sourceMappingURL=knex.service.js.map