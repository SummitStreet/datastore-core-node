#!/bin/bash

set -euo pipefail

echo "init-localstack.sh: Started"

awslocal s3 ls > /dev/null 2>&1
while [ $? -ne 0 ]; do
  echo "init-localstack.sh:  Waiting for LocalStack S3 to be ready..."
  sleep 5
  awslocal s3 ls > /dev/null 2>&1
done

echo "init-localstack.sh:  LocalStack S3 is ready."

awslocal s3 mb s3://datastore-core-node
awslocal s3 cp /tmp/localstack-data/geojson.json s3://datastore-core-node/geojson.json

echo "init-localstack.sh: Finished"

