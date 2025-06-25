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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HTTPBearerStrategy = void 0;
const passport_1 = require("@nestjs/passport");
const common_1 = require("@nestjs/common");
const passport_http_bearer_1 = require("passport-http-bearer");
const Auth_service_1 = require("../Auth.service");
let HTTPBearerStrategy = class HTTPBearerStrategy extends (0, passport_1.PassportStrategy)(passport_http_bearer_1.Strategy, 'http-bearer') {
    authService;
    constructor(authService) {
        super();
        this.authService = authService;
    }
    async validate(token) {
        const user = await this.authService.findUser(token);
        if (!user) {
            throw new common_1.UnauthorizedException();
        }
        return user;
    }
};
exports.HTTPBearerStrategy = HTTPBearerStrategy;
exports.HTTPBearerStrategy = HTTPBearerStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Auth_service_1.AuthService])
], HTTPBearerStrategy);
//# sourceMappingURL=HTTPBearer.strategy.js.map