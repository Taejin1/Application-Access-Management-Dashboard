import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import * as compression from 'compression';
import * as morgan from 'morgan';
import * as bodyParser from 'body-parser';
import * as dotenv from 'dotenv';

import { AppModule } from './Modules/app.module';
import { ValidationPipe } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { ErrorsInterceptor } from './Interceptors/DomainError.interceptor';
import { normalizePort } from './Utils/port.util';

dotenv.config();

async function bootstrap() {
  const PORT: number = normalizePort(process.env.HTTP_PORT || process.env.PORT, 3001);
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useLogger((app.get(WINSTON_MODULE_NEST_PROVIDER)));
  app.enableCors({ credentials: true });
  app.use(helmet());
  app.use(compression())
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'tiny'));

  // Extend limit to 20mb for large payloads such as base64 image data
  app.use(bodyParser.json({ limit: '20mb' }));
  app.use(bodyParser.urlencoded({ limit: '20mb', extended: true }));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      validationError: {
        target: false,
        value: false,
      },
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new ErrorsInterceptor());

  app.setGlobalPrefix('');
  await app.listen(PORT);

  console.log(`Application running on port ${PORT}`);

}
bootstrap();
