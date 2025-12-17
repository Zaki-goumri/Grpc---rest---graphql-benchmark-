# API Benchmark

This project is a benchmark comparison between three different API styles: REST, GraphQL, and gRPC. It uses a NestJS backend and k6 for load testing.

## Project Structure

- `src`: Contains the NestJS application source code.
  - `users`: A module that implements the same User service for all three API styles.
    - `users.controller.ts`: REST controller.
    - `users.grpc.controller.ts`: gRPC controller.
    - `users.resolver.ts`: GraphQL resolver.
- `load-test`: Contains the k6 benchmark scripts.
  - `rest-benchmark.js`: REST benchmark script.
  - `graphql-benchmark.js`: GraphQL benchmark script.
  - `grpc-benchmark.js`: gRPC benchmark script.
- `proto`: Contains the Protocol Buffers definition for the gRPC service.
- `results`: The output of the benchmark tests will be saved in this directory.

## Getting Started

1.  **Install dependencies:**
    ```bash
    pnpm install
    ```
2.  **Start the application:**
    ```bash
    pnpm run start:prod
    ```

## Running the Benchmarks

You can run the benchmarks individually or all at once. The results will be stored in the `results` directory.

- **Run all benchmarks:**
  ```bash
  pnpm run benchmark:all
  ```

- **Run REST benchmark:**
  ```bash
  pnpm run benchmark:rest
  ```

- **Run GraphQL benchmark:**
  ```bash
  pnpm run benchmark:graphql
  ```

- **Run gRPC benchmark:**
  ```bash
  pnpm run benchmark:grpc
  ```

## Benchmark Details

Each benchmark script performs the following operations:

- Get a list of users.
- Get a single user by ID.
- Create a new user.

The benchmarks are configured to run in stages, gradually increasing the load and then ramping down. The `k6` scripts measure the request duration, error rate, and serialization/deserialization time (for REST and GraphQL).

