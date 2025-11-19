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
 * The PostgreSqlDataStore component provides access to data stored in a
 * PostgreSQL database.
 */

import { randomUUID } from "crypto";
import fs from "fs";
import pgPromise from "pg-promise";
import type pg from "pg-promise/typescript/pg-subset.ts";

import DataStore from "../DataStore.ts";
import { DATASTORE_COMMAND_ERROR, DATASTORE_CONNECTION_ERROR, DataStoreError } from "../DataStoreError.ts";
import type { PostgreSqlDataStoreConfiguration } from "./Types.ts";

/**
 * The PostgresDataStore class provides the foundation upon which to construct
 * DataStore types that rely on PostgreSQL for all data query, data
 * manipulation, and data control operations.
 *
 * This type will make use of the following environment variables if a
 * PostgreSqlDataStoreConfiguration object is not provided.
 *
 *    POSTGRES_HOSTNAME
 *       The hostname of the PostgreSQL server.
 *    POSTGRES_PORT
 *       The TCP port of the PostgreSQL server.  If not specified, the default
 *       port (i.e.: 5432) is used.
 *    POSTGRES_DATABASE
 *       The name of the database to which all SQL commands will be executed.
 *    POSTGRES_USERNAME
 *       The database user on whose behalf the connection is being made.
 *    POSTGRES_PASSWORD
 *       The database user's password.
 *    POSTGRES_MAX_CONNECTIONS
 *       The optional maximum size of the PostgreSQL connection pool.  If not
 *       specified, the default value is 30 connections.
 *    POSTGRES_CA
 *       The optional full path and file name of the SSL certificate used to
 *       encrypt traffic from a PostgreSQL instance to a client.
 *    POSTGRES_DEBUG
 *       The optional flag indicating whether or not debug logging is enabled.
 */
export default class PostgreSqlDataStore<T> extends DataStore<T> {
  protected static readonly DATABASE_CONNECTION_SQL = "SELECT version()";

  protected static readonly defaultConfiguration: PostgreSqlDataStoreConfiguration = {
    hostName: process.env.POSTGRES_HOSTNAME || "",
    port: parseInt(process.env.POSTGRES_PORT || "5432"),
    databaseName: process.env.POSTGRES_DATABASE || "",
    username: process.env.POSTGRES_USERNAME || "",
    password: process.env.POSTGRES_PASSWORD || "",
    maxConnections: parseInt(process.env.POSTGRES_MAX_CONNECTIONS || "30"),
    caCertificatePath: process.env.POSTGRES_CA !== undefined ? process.env.POSTGRES_CA : undefined,
    debug: process.env.POSTGRES_DEBUG !== undefined ? JSON.parse(process.env.POSTGRES_DEBUG) : undefined
  };

  protected static readonly initOptions: pgPromise.IInitOptions<unknown, pg.IClient> = {
    capSQL: true
  };

  protected configuration: PostgreSqlDataStoreConfiguration = PostgreSqlDataStore.defaultConfiguration;
  protected connectionParameters: pg.IConnectionParameters<pg.IClient> | undefined;
  protected database: pgPromise.IDatabase<unknown, pg.IClient> | undefined;

  /**
   * Creates a new instance of PostgreSqlDataStore.
   *
   * @param postgreSqlDataStoreConfiguration
   *    An optional PostgreSqlDataStoreConfiguration object that, if provided,
   *    overrides the PostgreSQL database configuration specified via OS
   *    environment variables.
   */
  constructor(postgreSqlDataStoreConfiguration?: PostgreSqlDataStoreConfiguration) {
    super();
    if (postgreSqlDataStoreConfiguration) {
      this.configuration = postgreSqlDataStoreConfiguration;
    }
  }

  /**
   * Verifies that a valid connection has been established.
   *
   * @returns
   *    A Promise<void> that resolves once the connection has been validated.
   * @throws DataStoreError
   *    Thrown if the transaction resulted in an error.
   */
  async connect(): Promise<void> {
    this.connectionParameters = await this.getConnectionParameters();
    const main: pgPromise.IMain<unknown, pg.IClient> = pgPromise(PostgreSqlDataStore.initOptions);
    this.database = main(this.connectionParameters);

    console.log(
      `PostgreSqlDataStore::connect(): Created database connection pool for ${this.connectionParameters?.host}:${this.connectionParameters?.port}`
    );

    try {
      await this.database
        .any(PostgreSqlDataStore.DATABASE_CONNECTION_SQL)
        .then(resultSet => console.log(`PostgreSqlDataStore::connect(): ${JSON.stringify(resultSet)}`));
    } catch (error) {
      throw new DataStoreError("PostgreSqlDataStore::connect()", DATASTORE_CONNECTION_ERROR, error as Error);
    }
  }

  /**
   * Closes the connection to the underlying datastore.
   *
   * @returns
   *    A Promise<void> that resolves once the connection has been closed.
   */
  async disconnect(): Promise<void> {
    if (this.database !== undefined && !this.database.$pool.ending && !this.database.$pool.ended) {
      await this.database.$pool.end();
      this.database = undefined;
      console.log("PostgreSqlDataStore::disconnect(): Database connection pool closed");
    }
  }

  /**
   * Executes a PostgreSQL dynamic SQL command.
   *
   * @param query
   *    The SQL query to be executed.
   * @returns
   *    An array of objects of type T that contain the results of the SQL query,
   *    or undefined if no results were returned.
   * @throws DataStoreError
   *    Thrown if the query could not be successfully executed.
   */
  protected async execute<T>(query: string): Promise<T[] | undefined> {
    try {
      if (this.configuration.debug) {
        console.log(`PostgreSqlDataStore::execute(): Executing SQL command '${query}'`);
      }
      return (await this.database?.any(query)) as T[];
    } catch (error) {
      throw new DataStoreError("PostgreSqlDataStore::execute()", DATASTORE_COMMAND_ERROR, error as Error);
    }
  }

  /**
   * Executes a PostgreSQL prepared statement.
   *
   * @param query
   *    The PostgreSQL SQL query to be executed.
   * @param inputValues
   *    An array of variables to be bound to the prepared statement before it
   *    is executed.
   * @returns
   *    An array of objects of type T that contain the results of the SQL query,
   *    or undefined if no results were returned.
   * @throws DataStoreError
   *    Thrown if the query could not be successfully executed.
   */
  protected async executePreparedStatement<T>(query: string, inputValues: unknown[]): Promise<T[] | undefined> {
    try {
      query = query.replace(/\s\s+/g, " ");
      const preparedStatement: pgPromise.PreparedStatement = new pgPromise.PreparedStatement({
        name: `PostgreSqlDatastore-${randomUUID()}`,
        text: query,
        values: inputValues
      });
      if (this.configuration.debug) {
        console.log(
          `PostgreSqlDataStore::executePreparedStatement(): Executing prepared statement '${preparedStatement}'`
        );
      }
      return (await this.database?.any(preparedStatement)) as T[];
    } catch (error) {
      throw new DataStoreError(
        "PostgreSqlDataStore::executePreparedStatement()",
        DATASTORE_COMMAND_ERROR,
        error as Error
      );
    }
  }

  /**
   * Retrieves an pg.IConnectionParameters<pg.IClient> that may be used to
   * create a pgPromise.IDatabase<unknown, pg.IClient>.
   *
   * @returns
   *    A pg.IConnectionParameters<pg.IClient> that may be used to create a
   *    pgPromise.IDatabase<unknown, pg.IClient>.
   */
  protected async getConnectionParameters(): Promise<pg.IConnectionParameters<pg.IClient>> {
    this.connectionParameters = {
      host: this.configuration.hostName,
      port: this.configuration.port,
      database: this.configuration.databaseName,
      user: this.configuration.username,
      password: this.configuration.password,
      ssl: this.getSslConfig(),
      max: this.configuration.maxConnections
    };

    console.log(
      `PostgreSqlDataStore::getConnectionParameters(): Generated connection parameters for PostgreSQL located at ${this.connectionParameters.host}:${this.connectionParameters.port}`
    );

    return this.connectionParameters;
  }

  /**
   * Retrieves the password to be used to connect to the PostgreSQL database.
   *
   * @returns
   *    A Promise<string> that, when resolved, contains the password to be used
   *    to connect with the PostgreSQL database.
   */
  protected async getPassword(): Promise<string> {
    return Promise.resolve(this.configuration.password);
  }

  /**
   * Retrieves a pg.ISSLConfig that may be used to securely connect to the
   * PostgreSQL database.  If no certificate is available, attempt to connect to
   * the database without SSL authentication.
   *
   * @returns
   *    A Promise<pg.ISSLConfig> that, when resolved, will contain a
   *    pg.ISSLConfig that may be used to securely connect to the PostgreSQL
   *    database.
   */
  protected getSslConfig(): pg.ISSLConfig | undefined {
    const sslConfig: pg.ISSLConfig = {};
    if (this.configuration.caCertificatePath === undefined) {
      console.log("PostgreSqlDataStore::getSslConfig():  No certificate path specified; no SSL configuration required");
      return undefined;
    }
    if (fs.existsSync(this.configuration.caCertificatePath)) {
      sslConfig.ca = fs.readFileSync(this.configuration.caCertificatePath).toString("utf-8");
    } else {
      sslConfig.rejectUnauthorized = false;
      console.log(
        "PostgreSqlDataStore::getSslConfig():  No certificate path specified; disabling SSL certificate validation"
      );
    }
    return sslConfig;
  }

  /**
   * Creates an entity in the underlying datastore.  By default the object is
   * returned without insertion into the underlying datastore.  Subclasses
   * should implement type and database specific insertion logic.
   *
   * @param <T>
   *    The type of object to be created.
   * @param object
   *    An object of type T that will be persisted in the underlying datastore.
   *    The object should contain the state required to successfully create the
   *    corresponding entity.
   * @returns
   *    An object of type T that was persisted in the underlying datastore.
   * @throws DataStoreError
   *    Thrown if the transaction resulted in an error.
   */
  async create(object: T): Promise<T | undefined> {
    return new Promise(resolve => {
      resolve(object);
    });
  }

  /**
   * Deletes an entity from the underlying datastore.  By default the object
   * is returned without deletion from the underlying datastore.  Subclasses
   * should implement type and database specific deletion logic.
   *
   * @param <T>
   *    The type of object to be deleted.
   * @param object
   *    An object of type T that will be removed from the underlying data store.
   *    The object should contain the state required to successfully delete the
   *    corresponding entity.
   * @returns
   *    An object of type T that was removed from the underlying datastore.
   * @throws DataStoreError
   *    Thrown if the transaction resulted in an error.
   */
  async delete(object: T): Promise<T | undefined> {
    return new Promise(resolve => {
      resolve(object);
    });
  }

  /**
   * Retrieves an entity from the underlying datastore.  By default the object
   * is returned without accessing the underlying datastore.  Subclasses should
   * implement type and database specific retrieval logic.
   *
   * @param <T>
   *    The type of object to be retrieved.
   * @param object
   *    An object of type T that will be retrieved from the underlying data
   *    store.  The object should contain the state required to retrieve the
   *    corresponding entity.
   * @returns
   *    An object of type T that was retrieved from the underlying datastore.
   * @throws DataStoreError
   *    Thrown if the transaction resulted in an error.
   */
  async retrieve(object: T): Promise<T | undefined> {
    return new Promise(resolve => {
      resolve(object);
    });
  }

  /**
   * Updates an entity in the underlying datastore.  By default the object is
   * returned without modification to the underlying datastore.  Subclasses
   * should implement type and database specific update logic.
   *
   * @param <T>
   *    The type of object to be updated.
   * @param object
   *    An object of type T that represents the entity to be updated.  The
   *    object should contain the state required successfully update the
   *    corresponding entity.
   * @returns
   *    An object of type T that was updated in the underlying datastore.
   * @throws DataStoreError
   *    Thrown if the transaction resulted in an error.
   */
  async update(object: T): Promise<T | undefined> {
    return new Promise(resolve => {
      resolve(object);
    });
  }
}
