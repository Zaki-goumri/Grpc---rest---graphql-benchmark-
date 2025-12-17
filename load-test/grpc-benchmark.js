import grpc from 'k6/net/grpc';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 200 },
    { duration: '1m', target: 1000 },
    { duration: '30s', target: 10000 },
    { duration: '1m', target: 50000 },
    { duration: '30s', target: 200 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    grpc_req_duration: ['p(95)<500'],
    errors: ['rate<0.1'],
  },
};

const client = new grpc.Client();
client.load(['../proto'], 'users.proto');

export default function () {
  client.connect('localhost:5000', {
    plaintext: true,
  });

  let response = client.invoke('users.UsersService/FindAll', {});
  check(response, {
    'FindAll status is OK': (r) => r && r.status === grpc.StatusOK,
    'FindAll has users': (r) =>
      r.message && r.message.users && r.message.users.length > 0,
  }) || errorRate.add(1);

  sleep(0.1);

  response = client.invoke('users.UsersService/FindOne', { id: 1 });
  check(response, {
    'FindOne status is OK': (r) => r && r.status === grpc.StatusOK,
    'FindOne returns user': (r) => r.message && r.message.id === 1,
  }) || errorRate.add(1);

  sleep(0.1);

  response = client.invoke('users.UsersService/Create', {
    name: `User ${Date.now()}`,
    email: `user${Date.now()}@example.com`,
  });
  check(response, {
    'Create status is OK': (r) => r && r.status === grpc.StatusOK,
    'Create returns user': (r) => r.message && r.message.id !== undefined,
  }) || errorRate.add(1);

  sleep(1);

  client.close();
}
