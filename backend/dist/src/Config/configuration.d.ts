export interface IDatabaseConnectionConfig {
    host: string;
    port: string;
    user: string;
    password: string;
    database: string;
}
export interface IDatabaseConfig {
    connection: IDatabaseConnectionConfig;
}
export interface IAuthADCredentialsConfig {
    tenantID: string;
    clientID: string;
}
export interface IAuthADMetadataConfig {
    authority: string;
    sts: string;
    discovery: string;
    version: string;
}
export interface IAuthADSettingsConfig {
    validateIssuer: boolean;
    passReqToCallback: boolean;
    loggingLevel: 'info' | 'warn' | 'error';
    loggingNoPII: boolean;
}
export interface IAuthADConfig {
    credentials: IAuthADCredentialsConfig;
    metadata: IAuthADMetadataConfig;
    settings: IAuthADSettingsConfig;
}
export interface IAuthConfig {
    ad: IAuthADConfig;
}
export interface IConfig {
    database: IDatabaseConfig;
    auth: IAuthConfig;
}
declare const _default: () => IConfig;
export default _default;
