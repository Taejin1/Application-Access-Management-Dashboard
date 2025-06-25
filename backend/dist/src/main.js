"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const helmet_1 = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const app_module_1 = require("./Modules/app.module");
const common_1 = require("@nestjs/common");
const nest_winston_1 = require("nest-winston");
const DomainError_interceptor_1 = require("./Interceptors/DomainError.interceptor");
const port_util_1 = require("./Utils/port.util");
dotenv.config();
async function bootstrap() {
    const PORT = (0, port_util_1.normalizePort)(process.env.HTTP_PORT || process.env.PORT, 3001);
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useLogger((app.get(nest_winston_1.WINSTON_MODULE_NEST_PROVIDER)));
    app.enableCors({ credentials: true });
    app.use((0, helmet_1.default)());
    app.use(compression());
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'tiny'));
    app.use(bodyParser.json({ limit: '20mb' }));
    app.use(bodyParser.urlencoded({ limit: '20mb', extended: true }));
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        validationError: {
            target: false,
            value: false,
        },
        transform: true,
    }));
    app.useGlobalInterceptors(new DomainError_interceptor_1.ErrorsInterceptor());
    app.setGlobalPrefix('');
    await app.listen(PORT);
    console.log(`Application running on port ${PORT}`);
}
bootstrap();
//# sourceMappingURL=main.js.map