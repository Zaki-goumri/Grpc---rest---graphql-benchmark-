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

const BASE_URL = 'http://localhost:3000/graphql';

const params = {
  headers: {
    'Content-Type': 'application/json',
  },
};

export default function () {
  let start, body, query, res;

  start = Date.now();
  query = JSON.stringify({
    query: `
      query {
        users {
          id
          name
          email
        }
      }
    `,
  });
  serializationTime.add(Date.now() - start);

  res = http.post(BASE_URL, query, params);

  start = Date.now();
  body = JSON.parse(res.body);
  deserializationTime.add(Date.now() - start);

  check(res, {
    'Query users status is 200': (r) => r.status === 200,
    'Query users has data': () =>
      body.data && body.data.users && body.data.users.length > 0,
    'Query users no errors': () => !body.errors,
  }) || errorRate.add(1);

  sleep(0.1);

  start = Date.now();
  query = JSON.stringify({
    query: `
      query GetUser($id: Int!) {
        user(id: $id) {
          id
          name
          email
        }
      }
    `,
    variables: {
      id: 1,
    },
  });
  serializationTime.add(Date.now() - start);

  res = http.post(BASE_URL, query, params);

  start = Date.now();
  body = JSON.parse(res.body);
  deserializationTime.add(Date.now() - start);

  check(res, {
    'Query user status is 200': (r) => r.status === 200,
    'Query user returns data': () =>
      body.data && body.data.user && body.data.user.id === 1,
    'Query user no errors': () => !body.errors,
  }) || errorRate.add(1);

  sleep(0.1);

  const timestamp = Date.now();
  start = Date.now();
  const mutation = JSON.stringify({
    query: `
      mutation CreateUser($name: String!, $email: String!) {
        createUser(name: $name, email: $email) {
          id
          name
          email
        }
      }
    `,
    variables: {
      name: `User ${timestamp}`,
      email: `user${timestamp}@example.com`,
    },
  });
  serializationTime.add(Date.now() - start);

  res = http.post(BASE_URL, mutation, params);

  start = Date.now();
  body = JSON.parse(res.body);
  deserializationTime.add(Date.now() - start);

  check(res, {
    'Mutation createUser status is 200': (r) => r.status === 200,
    'Mutation createUser returns data': () =>
      body.data &&
      body.data.createUser &&
      body.data.createUser.id !== undefined,
    'Mutation createUser no errors': () => !body.errors,
  }) || errorRate.add(1);

  sleep(1);
}

export function setup() {
  const testQuery = JSON.stringify({
    query: '{ __typename }',
  });

  const res = http.post(BASE_URL, testQuery, params);

  if (res.status !== 200) {
    throw new Error(`GraphQL endpoint not available. Status: ${res.status}`);
  }

  console.log('✓ GraphQL endpoint is ready');
}
