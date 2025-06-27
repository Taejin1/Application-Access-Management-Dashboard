"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const Auth_service_1 = require("../../Services/Auth/Auth.service");
const axios_1 = require("@nestjs/axios");
const HTTPBearer_strategy_1 = require("../../Services/Auth/Strategies/HTTPBearer.strategy");
const Users_module_1 = require("../Users/Users.module");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            passport_1.PassportModule.register({ defaultStrategy: ['http-bearer'] }),
            Users_module_1.UsersModule,
            axios_1.HttpModule,
        ],
        providers: [HTTPBearer_strategy_1.HTTPBearerStrategy, Auth_service_1.AuthService],
        exports: [passport_1.PassportModule, Auth_service_1.AuthService],
    })
], AuthModule);
//# sourceMappingURL=Auth.module.js.map