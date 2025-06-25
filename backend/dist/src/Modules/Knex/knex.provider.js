"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createKnexProviders = createKnexProviders;
function createKnexProviders(options, constants) {
    const providers = [];
    for (let i = 0; i < options.length; i++) {
        providers.push({
            provide: constants[i],
            useValue: options[i],
        });
    }
    return providers;
}
//# sourceMappingURL=knex.provider.js.map