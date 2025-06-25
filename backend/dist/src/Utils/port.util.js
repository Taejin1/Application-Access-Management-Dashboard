"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePort = normalizePort;
function normalizePort(port, defaultPort) {
    if (port) {
        const val = typeof port === 'string' ? parseInt(port, 10) : port;
        if (!Number.isNaN(val) && val > 0) {
            return val;
        }
    }
    return defaultPort;
}
//# sourceMappingURL=port.util.js.map