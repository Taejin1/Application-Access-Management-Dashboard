export declare enum DomainErrorKey {
    BAD_REQUEST = 400,
    NOT_FOUND = 404,
    INTERNAL = 500,
    CONFLICT = 409
}
export interface IDomainError {
    message: string;
    errorKey: DomainErrorKey;
}
export declare class DomainError implements IDomainError {
    message: string;
    errorKey: DomainErrorKey;
    constructor(message: string, errorKey?: DomainErrorKey);
}
