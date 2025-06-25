"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainErrorToRestResponse = domainErrorToRestResponse;
const common_1 = require("@nestjs/common");
const Domain_error_1 = require("../Errors/Domain.error");
function domainErrorToRestResponse(err) {
    if (err instanceof common_1.HttpException) {
        return err;
    }
    if (err instanceof Domain_error_1.DomainError) {
        switch (err.errorKey) {
            case Domain_error_1.DomainErrorKey.NOT_FOUND:
                return new common_1.NotFoundException(err.message);
            case Domain_error_1.DomainErrorKey.CONFLICT:
                return new common_1.ConflictException(err.message);
            case Domain_error_1.DomainErrorKey.INTERNAL:
                return new common_1.InternalServerErrorException(err.message);
            default:
                return new common_1.InternalServerErrorException(err.message);
        }
    }
    console.error(err);
    return new common_1.InternalServerErrorException();
}
//# sourceMappingURL=domainErrorResolver.util.js.map