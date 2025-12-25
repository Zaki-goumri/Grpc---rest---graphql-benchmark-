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

## Benchmark Results

All tests were conducted with up to 1000 concurrent users over 3.5 minutes with 5 ramping stages.

### gRPC Performance

| Metric | Value |
|--------|-------|
| **Throughput** | 62.50 iterations/s |
| **Total Iterations** | 13,153 (100% success) |
| **Request Duration (p95)** | 7.24s |
| **Request Duration (avg)** | 1.64s |
| **Request Duration (median)** | 647.98ms |
| **Data Received** | 4.6 GB @ 22 MB/s |
| **Data Sent** | 9.4 MB @ 45 kB/s |
| **Checks Success Rate** | 100% (78,918/78,918) |
| **Failure Rate** | 0% ✅ |

**Key Strengths:**
- Perfect reliability with zero errors
- Highest throughput among all tested APIs
- Binary Protocol Buffers format for efficient serialization
- Excellent for microservices communication

### REST Performance

| Metric | Value |
|--------|-------|
| **Throughput** | 42.86 iterations/s |
| **Total Iterations** | 9,028 (1 interrupted) |
| **Request Duration (p95)** | 2.9s |
| **Request Duration (avg)** | 988.06ms |
| **Request Duration (median)** | 780.97ms |
| **HTTP Requests** | 27,087 @ 128.58 req/s |
| **Data Received** | 8.0 GB @ 38 MB/s |
| **Data Sent** | 3.2 MB @ 15 kB/s |
| **Checks Success Rate** | 99.98% (54,166/54,174) |
| **Failure Rate** | 0.01% (4 failed requests) ✅ |
| **Deserialization Time (avg)** | 2,034µs |

**Key Strengths:**
- Best response time (p95: 2.9s)
- Near-perfect reliability (99.98% success)
- Simple and easy to implement
- Excellent for small-to-medium scale applications

### GraphQL Performance

| Metric | Value |
|--------|-------|
| **Throughput** | 38.88 iterations/s |
| **Total Iterations** | 8,295 (211 interrupted) |
| **Request Duration (p95)** | 9.12s |
| **Request Duration (avg)** | 3.56s |
| **Request Duration (median)** | 389.83ms |
| **HTTP Requests** | 22,476 @ 105.36 req/s |
| **Data Received** | 2.0 GB @ 9.3 MB/s |
| **Data Sent** | 7.0 MB @ 33 kB/s |
| **Checks Success Rate** | 95.70% (63,177/66,009) |
| **Failure Rate** | 6.30% (1,416 failed requests) ⚠️ |
| **Deserialization Time (avg)** | 5.18µs |

**Failure Breakdown:**
- Query users: 15% failure rate (1,164 failures)
- Query user by ID: 2% failure rate (88 failures)
- Create user mutation: 3% failure rate (164 failures)

**Performance Issues:**
- Lowest throughput among all APIs
- 211 interrupted iterations indicate resource exhaustion
- Highest failure rate and response times
- CPU-bound operations expose Node.js limitations

## Performance Comparison

### Throughput (iterations/second)
1. **gRPC**: 62.50 req/s ✅ Best (45% faster than REST)
2. **REST**: 42.86 req/s
3. **GraphQL**: 38.88 req/s (38% slower than gRPC)

### Response Time (p95)
1. **REST**: 2.9s ✅ Best
2. **gRPC**: 7.24s (2.5× slower than REST)
3. **GraphQL**: 9.12s (3.1× slower than REST)

### Reliability (Success Rate)
1. **gRPC**: 100% ✅ Perfect
2. **REST**: 99.98% ✅ Excellent
3. **GraphQL**: 95.70% ⚠️ Poor (4.3% failure rate)

### Network Efficiency
1. **gRPC**: Most efficient binary protocol (9.4 MB sent for 4.6 GB received)
2. **REST**: Moderate (3.2 MB sent for 8.0 GB received)
3. **GraphQL**: (7.0 MB sent for 2.0 GB received)

## Conclusions

### gRPC: The High-Performance Champion
**Best for: Large-scale production systems and microservices**

- **Highest throughput** (62.50 req/s) - 45% better than REST
- **Perfect reliability** (100% success, 0% failures)
- **Binary Protocol Buffers** minimize network payload and CPU overhead
- **Low failure ratio** makes it ideal for mission-critical systems
- **Recommended for:** Microservices communication, high-traffic APIs, distributed systems

### REST: The Balanced Option
**Best for: Small-to-medium scale applications**

- **Best response times** (2.9s p95) - 2.5× faster than gRPC
- **Near-perfect reliability** (99.98% success, only 4 failures)
- **Simple and straightforward** - easy to implement and debug
- **Wide tooling support** and universal understanding
- **Stable under load** with predictable performance
- **Recommended for:** Traditional web applications, public APIs, quick prototypes

### GraphQL: The Flexible but Resource-Intensive Option
**Best for: Low-traffic applications requiring flexible data fetching**

- **Lowest throughput** (38.88 req/s) - 38% slower than gRPC
- **Highest failure rate** (6.30% - 1,416 failed requests)
- **CPU-bound operations** where Node.js single-threaded nature becomes a bottleneck
- **Higher costs** in both CPU usage and network overhead due to query parsing, validation, and schema resolution
- **211 interrupted iterations** indicate resource exhaustion under high load
- **Unfair comparison note:** GraphQL's performance bottleneck is heavily CPU-bound, which exposes Node.js's inherent weakness in handling compute-intensive tasks under high concurrency

**⚠️ Production Recommendations for GraphQL:**
- Implement query complexity limits and depth restrictions
- Add DataLoader for batching and caching
- Use Redis for response caching
- Implement rate limiting per query type
- Consider using a more performant runtime (e.g., Rust/Go GraphQL server)

### Final Verdict

**Choose gRPC** when you need maximum throughput, minimal network overhead, and perfect reliability for large-scale distributed systems.

**Choose REST** when you need simplicity, fast response times, and stable performance for typical web applications.

**Choose GraphQL** when flexible data fetching is more important than raw performance, but be prepared to invest in optimizations (caching, DataLoader, query limits) before handling high traffic.

### Test Environment

- **Load Pattern**: Up to 1,000 concurrent virtual users
- **Duration**: 3 minutes 30 seconds
- **Stages**: 5 ramping stages (gradual increase and decrease)
- **Operations**: FindAll, FindOne, Create
- **Backend**: NestJS (Node.js)
- **Testing Tool**: k6

