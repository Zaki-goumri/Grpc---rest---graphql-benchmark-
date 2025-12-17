#!/bin/bash

# run-benchmarks.sh
# Script to run all benchmarks and compare results

echo "NestJS Benchmark Suite"
echo "REST API vs GraphQL vs gRPC"

mkdir -p results

echo ""
echo "Running REST API benchmark..."
k6 run --out json=results/rest-results.json load-test/rest-benchmark.js

echo ""
echo "Running GraphQL benchmark..."
k6 run --out json=results/graphql-results.json load-test/graphql-benchmark.js

echo ""
echo "Running gRPC benchmark..."
k6 run --out json=results/grpc-results.json load-test/grpc-benchmark.js

echo ""
echo "All benchmarks completed!"
echo "Results saved in ./results directory"

