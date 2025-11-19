--
-- This PostgreSQL SQL script is used to create the test database and tables.
-- This script will fail if the database already exists.
--

CREATE DATABASE test;

-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

\c test;

CREATE TABLE test (
  id UUID NOT NULL DEFAULT gen_random_uuid(), --uuid_generate_v4(),
  key TEXT NOT NULL,
  value TEXT NOT NULL
);

INSERT INTO test (key, value) VALUES ('foo', 'bar');
