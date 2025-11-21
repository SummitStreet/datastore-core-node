# @summitstreet/datastore-core-node

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Usage](#usage)
  - [Installation](#installation)
  - [Build](#build)
  - [Run](#run)
- [Version History](#version-history)
- [References](#references)

## Overview

The Core DataStore SDK for Node is a framework for building services that interact with datastores.

## Prerequisites
[Node.js](https://nodejs.org)
[Docker Desktop](https://www.docker.com/products/docker-desktop)

## Usage

### Installation

#### Installation
```bash
npm install
```

####  Re-Installation
```bash
rm -rf node_modules ;rm package-lock.json ; npm install
```

### Build

```bash
npm run format ; npm run lint ; npm run build
```
### Test

```bash
npm run test
```

### Run

#### PostgreSQL
```bash
# Set PostgreSqlDataStore environment variables
export POSTGRES_HOSTNAME=localhost
export POSTGRES_PORT=5432
export POSTGRES_DATABASE=test
export POSTGRES_USERNAME=postgres
export POSTGRES_PASSWORD=postgres

# Query the database
MAIN_COMMAND="sql" MAIN_SQL="SELECT version()" npm run dev-cli
```

#### S3
```bash
 export S3_REGION="us-east-1"
 export S3_ACCESS_KEY_ID="access_key_id"
 export S3_SECRET_ACCESS_KEY="secret_access_key"

MAIN_COMMAND="s3" MAIN_S3_BUCKET="bucket" MAIN_S3_KEY="key" npm run dev-cli
```

## Version History
| Date | Version | Description |
| --- | --- | --- |
| 2025/11/18 | v1.0.0 | Initial release |
| 2025/11/20 | v1.2.0 | NPM Registry Support |

## References
