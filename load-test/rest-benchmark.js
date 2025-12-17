import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const serializationTime = new Trend('serialization_time');
const deserializationTime = new Trend('deserialization_time');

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
    http_req_duration: ['p(95)<500'],
    errors: ['rate<0.1'],
  },
};

const BASE_URL = 'http://localhost:3000';

export default function () {
  let res = http.get(`${BASE_URL}/users`);
  let start, body;

  start = Date.now();
  body = JSON.parse(res.body);
  deserializationTime.add(Date.now() - start);

  check(res, {
    'GET /users status is 200': (r) => r.status === 200,
    'GET /users has users': () => body.length > 0,
  }) || errorRate.add(1);

  sleep(0.1);

  res = http.get(`${BASE_URL}/users/1`);

  start = Date.now();
  body = JSON.parse(res.body);
  deserializationTime.add(Date.now() - start);

  check(res, {
    'GET /users/:id status is 200': (r) => r.status === 200,
    'GET /users/:id returns user': () => body.id === 1,
  }) || errorRate.add(1);

  sleep(0.1);

  const rawPayload = {
    name: `User ${Date.now()}`,
    email: `user${Date.now()}@example.com`,
  };

  start = Date.now();
  const payload = JSON.stringify(rawPayload);
  serializationTime.add(Date.now() - start);

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  res = http.post(`${BASE_URL}/users`, payload, params);

  start = Date.now();
  body = JSON.parse(res.body);
  deserializationTime.add(Date.now() - start);

  check(res, {
    'POST /users status is 201': (r) => r.status === 201 || r.status === 200,
    'POST /users returns created user': () => body.id !== undefined,
  }) || errorRate.add(1);

  sleep(1);
}
