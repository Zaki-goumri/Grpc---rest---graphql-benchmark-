import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
  console.log('HTTP/GraphQL server running on http://localhost:3000');

  const grpcApp = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'users',
        protoPath: join(__dirname, '../proto/users.proto'),
        url: '0.0.0.0:5000',
      },
    },
  );
  await grpcApp.listen();
  console.log('gRPC server running on 0.0.0.0:5000');
}
bootstrap();
