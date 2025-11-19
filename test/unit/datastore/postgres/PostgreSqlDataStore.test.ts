/**
 * @license
 * The MIT License (MIT)
 *
 * Copyright (c) 2025 David Padgett/Summit Street Technologies.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * @file
 * Unit tests for the constructs in
 * src/datastore/postgres/PostgreSqlDataStore.ts.
 */

import pgPromise from "pg-promise";
import type pg from "pg-promise/typescript/pg-subset.ts";

import PostgreSqlDataStore from "../../../../src/datastore/postgres/PostgreSqlDataStore.ts";
import { PostgreSqlDataStoreConfiguration } from "../../../../src/datastore/postgres/Types.ts";

const configuration: PostgreSqlDataStoreConfiguration = {
  hostName: "localhost",
  port: 5433,
  databaseName: "test",
  username: "postgres",
  password: "postgres",
  maxConnections: 5
};

interface TestRecord {
  id: string;
  key: string;
  value: string;
}

class TestPostgreSqlDataStore extends PostgreSqlDataStore<TestRecord> {
  constructor(postgreSqlDataStoreConfiguration?: PostgreSqlDataStoreConfiguration) {
    super(postgreSqlDataStoreConfiguration);
  }

  async execute<T>(query: string): Promise<T[] | undefined> {
    return super.execute(query);
  }

  async executePreparedStatement<T>(query: string, inputValues: unknown[]): Promise<T[] | undefined> {
    return super.executePreparedStatement(query, inputValues);
  }

  getConfiguration(): PostgreSqlDataStoreConfiguration {
    return this.configuration;
  }

  static getDefaultConfiguration(): PostgreSqlDataStoreConfiguration {
    return PostgreSqlDataStore.defaultConfiguration;
  }

  async getConnectionParameters(): Promise<pg.IConnectionParameters<pg.IClient>> {
    return await super.getConnectionParameters();
  }

  async getConnectionParametersProperty(): Promise<pg.IConnectionParameters<pg.IClient> | undefined> {
    return this.connectionParameters;
  }

  getDatabaseProperty(): pgPromise.IDatabase<unknown, pg.IClient> {
    return this.database!;
  }

  async getPassword(): Promise<string> {
    return await super.getPassword();
  }

  getSslConfig(): pg.ISSLConfig | undefined {
    return super.getSslConfig();
  }

  async retrieve(object: TestRecord): Promise<TestRecord | undefined> {
    const sql = "SELECT id, key, value FROM test WHERE key=$1";
    const results = await this.executePreparedStatement<TestRecord>(sql, [object.key]);
    return results?.[0];
  }
}

describe("PostgreSqlDataStore", () => {
  const config: PostgreSqlDataStoreConfiguration = {
    hostName: "localhost",
    port: 1234,
    databaseName: "database",
    username: "username",
    password: "password",
    maxConnections: 5,
    caCertificatePath: ""
  };

  describe("constructor", () => {
    test("Instance without explicit configuration uses default configuration", () => {
      const dataStore = new TestPostgreSqlDataStore();
      expect(dataStore.getConfiguration()).toEqual(TestPostgreSqlDataStore.getDefaultConfiguration());
    });

    test("Instance with explicit configuration does not use default configuration", () => {
      const dataStore = new TestPostgreSqlDataStore(config);
      expect(dataStore.getConfiguration()).not.toEqual(TestPostgreSqlDataStore.getDefaultConfiguration());
      expect(dataStore.getConfiguration()).toEqual(config);
    });
  });

  describe("connect", () => {
    test("Create database connection with valid connection parameters succeeds", async () => {
      const dataStore = new TestPostgreSqlDataStore(configuration);
      await dataStore.connect();
      expect(dataStore.getDatabaseProperty()).toBeDefined();
      await dataStore.disconnect();
    });

    test("Create database connection with invalid hostname fails", async () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        hostName: "invalid_host_name"
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      await expect(async () => await dataStore.connect())
        .rejects.toThrow("Error - getaddrinfo ENOTFOUND invalid_host_name")
        .then(async () => {
          await dataStore.disconnect();
        });
    });

    test("Create database connection with invalid port fails", async () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        port: 1111
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      await expect(async () => await dataStore.connect())
        .rejects.toThrow("AggregateError - Error: connect ECONNREFUSED ::1:1111")
        .then(async () => {
          await dataStore.disconnect();
        });
    });

    test("Create database connection with invalid database name fails", async () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        databaseName: "foobar"
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      await expect(async () => await dataStore.connect())
        .rejects.toThrow(`DatabaseError - database "foobar" does not exist`)
        .then(async () => {
          await dataStore.disconnect();
        });
    });

    test("Create database connection with invalid user name fails", async () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        username: "foobar"
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      await expect(async () => await dataStore.connect())
        .rejects.toThrow(`DatabaseError - password authentication failed for user "foobar"`)
        .then(async () => {
          await dataStore.disconnect();
        });
    });

    test("Create database connection with invalid password fails", async () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        password: "foobar"
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      await expect(async () => await dataStore.connect())
        .rejects.toThrow(`DatabaseError - password authentication failed for user "postgres"`)
        .then(async () => {
          await dataStore.disconnect();
        });
    });
  });

  describe("disconnect", () => {
    test("Disconnecting a datastore that was connected succeeds", async () => {
      const dataStore = new TestPostgreSqlDataStore();
      await dataStore.connect();
      expect(dataStore.getDatabaseProperty()).toBeDefined();
      await dataStore.disconnect();
      expect(dataStore.getDatabaseProperty()).toBeUndefined();
    });

    test("Disconnecting a datastore that was not connected succeeds", async () => {
      const dataStore = new PostgreSqlDataStore();
      await dataStore.disconnect();
    });
  });

  describe("execute", () => {
    test("Execute a valid SQL statement succeeds", async () => {
      const sql = "SELECT id, key, value FROM test WHERE key='foo'";
      const dataStore = new TestPostgreSqlDataStore();
      await dataStore.connect();
      await expect(async () => await dataStore.execute(sql))
        .resolves.toEqual([{ id: expect.any(String), key: "foo", value: "bar" }])
        .then(async () => await dataStore.disconnect());
    });

    test("Execute an invalid SQL statement fails", async () => {
      const sql = `SELECT * FROM foobar`;
      const dataStore = new TestPostgreSqlDataStore(configuration);
      await dataStore.connect();
      await expect(async () => await dataStore.execute(sql))
        .rejects.toThrow(`relation "foobar" does not exist`)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("executePreparedStatement", () => {
    test("Execute a valid prepared statement succeeds", async () => {
      const sql = "SELECT id, key, value FROM test WHERE key=$1";
      const dataStore = new TestPostgreSqlDataStore();
      await dataStore.connect();
      await expect(async () => await dataStore.executePreparedStatement<TestRecord>(sql, ["foo"]))
        .resolves.toEqual([{ id: expect.any(String), key: "foo", value: "bar" }])
        .then(async () => await dataStore.disconnect());
    });

    test("Execute an invalid prepared statement fails", async () => {
      const sql = "SELECT id, key, value FROM foobar WHERE key=$1";
      const dataStore = new TestPostgreSqlDataStore();
      await dataStore.connect();
      await expect(async () => await dataStore.executePreparedStatement<TestRecord>(sql, ["foo"]))
        .rejects.toThrow(`relation "foobar" does not exist`)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("getConnectionParameters", () => {
    test("Create explicitly set connection parameters returns expected result", async () => {
      const connectionParameters: pg.IConnectionParameters<pg.IClient> = {
        host: configuration.hostName,
        port: configuration.port,
        database: configuration.databaseName,
        user: configuration.username,
        password: configuration.password,
        ssl: undefined,
        max: configuration.maxConnections
      };
      const dataStore = new TestPostgreSqlDataStore(configuration);
      const dataStoreConnectionParameters = await dataStore.getConnectionParameters();
      expect(dataStoreConnectionParameters).toEqual(connectionParameters);
    });
  });

  describe("getPassword", () => {
    test("Compare password set via explicit configuration returns expected result", async () => {
      const dataStore = new TestPostgreSqlDataStore(configuration);
      expect(await dataStore.getPassword()).toEqual(configuration.password);
    });
  });

  describe("getSslConfig", () => {
    test("SSL config with undefined certificate path returns undefined", () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        caCertificatePath: undefined
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      expect(dataStore.getSslConfig()).toBeUndefined();
    });

    test("SSL config with empty certificate path returns undefined", () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        caCertificatePath: ""
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      expect(dataStore.getSslConfig()).toEqual({ rejectUnauthorized: false });
    });

    test("SSL config with valid certificate path returns undefined", () => {
      const config: PostgreSqlDataStoreConfiguration = {
        ...configuration,
        caCertificatePath: "./test/config/postgres/ca-key.pem"
      };
      const dataStore = new TestPostgreSqlDataStore(config);
      expect(dataStore.getSslConfig()).toEqual({ ca: expect.any(String) });
    });
  });

  describe("create", () => {
    test("Default implementation returns expected result", async () => {
      const requestRecord: TestRecord = { id: "123", key: "foo", value: "bar" };
      const dataStore = new PostgreSqlDataStore<TestRecord>();
      await dataStore.connect();
      await expect(async () => await dataStore.create(requestRecord))
        .resolves.toBe(requestRecord)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("delete", () => {
    test("Default implementation returns expected result", async () => {
      const requestRecord: TestRecord = { id: "123", key: "foo", value: "bar" };
      const dataStore = new PostgreSqlDataStore<TestRecord>();
      await dataStore.connect();
      await expect(async () => await dataStore.delete(requestRecord))
        .resolves.toBe(requestRecord)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("retrieve", () => {
    test("Default implementation returns expected result", async () => {
      const requestRecord: TestRecord = { id: "123", key: "foo", value: "bar" };
      const dataStore = new PostgreSqlDataStore<TestRecord>();
      await dataStore.connect();
      await expect(async () => await dataStore.retrieve(requestRecord))
        .resolves.toBe(requestRecord)
        .then(async () => await dataStore.disconnect());
    });

    test("Retrieve object that exists succeeds", async () => {
      const requestRecord: TestRecord = { id: "", key: "foo", value: "" };
      const responseRecord: TestRecord = { id: expect.any(String), key: "foo", value: "bar" };
      const dataStore = new TestPostgreSqlDataStore();
      await dataStore.connect();
      await expect(async () => await dataStore.retrieve(requestRecord))
        .resolves.toEqual(responseRecord)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("update", () => {
    test("Default implementation returns expected result", async () => {
      const requestRecord: TestRecord = { id: "123", key: "foo", value: "bar" };
      const dataStore = new PostgreSqlDataStore<TestRecord>();
      await dataStore.connect();
      await expect(async () => await dataStore.update(requestRecord))
        .resolves.toBe(requestRecord)
        .then(async () => await dataStore.disconnect());
    });
  });
});
