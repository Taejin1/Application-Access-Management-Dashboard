import * as winston from 'winston';
export declare class Logger {
    private logger;
    constructor();
    getLogger(): winston.Logger;
    private initLogger;
}
