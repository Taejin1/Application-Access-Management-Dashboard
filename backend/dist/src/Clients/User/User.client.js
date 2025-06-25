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
exports.UserClient = void 0;
const knex_1 = require("knex");
const common_1 = require("@nestjs/common");
const constants_1 = require("../../Modules/Knex/constants");
let UserClient = class UserClient {
    knex;
    constructor(knex) {
        this.knex = knex;
    }
    async getUserByAzureId(azureId) {
        return this.knex('zcc_users')
            .select({
            id: 'id',
            azureId: 'azureId',
            givenName: 'given_name',
            familyName: 'family_name',
            uniqueName: 'unique_name',
            email: 'unique_name',
            avatar: 'avatar'
        })
            .where('azureId', azureId)
            .first();
    }
};
exports.UserClient = UserClient;
exports.UserClient = UserClient = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(constants_1.USER_KNEX_CONNECTION)),
    __metadata("design:paramtypes", [Function])
], UserClient);
//# sourceMappingURL=User.client.js.map