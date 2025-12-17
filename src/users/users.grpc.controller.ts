import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { UsersService } from './users.service';

@Controller()
export class UsersGrpcController {
  constructor(private readonly usersService: UsersService) {}

  @GrpcMethod('UsersService', 'FindAll')
  findAll() {
    return { users: this.usersService.findAll() };
  }

  @GrpcMethod('UsersService', 'FindOne')
  findOne(data: { id: number }) {
    return this.usersService.findOne(data.id);
  }

  @GrpcMethod('UsersService', 'Create')
  create(data: { name: string; email: string }) {
    return this.usersService.create(data);
  }
}
