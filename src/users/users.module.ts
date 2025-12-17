import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersGrpcController } from './users.grpc.controller';
import { UsersResolver } from './users.resolver';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController, UsersGrpcController],
  providers: [UsersService, UsersResolver],
})
export class UsersModule {}
