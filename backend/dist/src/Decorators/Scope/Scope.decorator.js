"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Scopes = void 0;
const common_1 = require("@nestjs/common");
const Scope_model_1 = require("../../Models/Scope/Scope.model");
const Scopes = (...scopes) => (0, common_1.SetMetadata)(Scope_model_1.SCOPES_KEY, scopes);
exports.Scopes = Scopes;
//# sourceMappingURL=Scope.decorator.js.map