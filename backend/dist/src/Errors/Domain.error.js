"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainError = exports.DomainErrorKey = void 0;
var DomainErrorKey;
(function (DomainErrorKey) {
    DomainErrorKey[DomainErrorKey["BAD_REQUEST"] = 400] = "BAD_REQUEST";
    DomainErrorKey[DomainErrorKey["NOT_FOUND"] = 404] = "NOT_FOUND";
    DomainErrorKey[DomainErrorKey["INTERNAL"] = 500] = "INTERNAL";
    DomainErrorKey[DomainErrorKey["CONFLICT"] = 409] = "CONFLICT";
})(DomainErrorKey || (exports.DomainErrorKey = DomainErrorKey = {}));
class DomainError {
    message;
    errorKey;
    constructor(message, errorKey) {
        this.message = message;
        this.errorKey = errorKey;
    }
}
exports.DomainError = DomainError;
//# sourceMappingURL=Domain.error.js.map