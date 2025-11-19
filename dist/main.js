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
 * The Main module provides CLI access to certain features of the
 * datastore-core-node SDK.
 */
import PostgreSqlDatastore from "./datastore/postgres/PostgreSqlDataStore.js";
import S3DataStore from "./datastore/s3/S3DataStore.js";
/**
 * An implementation of the PostgreSqlDatastore class that enables direct
 * execution of dynamic SQL.
 */
class MainPostgreSqlDatastore extends PostgreSqlDatastore {
    constructor() {
        super();
    }
    /**
     * Executes a PostgreSQL dynamic SQL command.
     *
     * @param query
     *    The SQL query to be executed.
     * @returns
     *    An array of objects of type T that contain the results of the SQL query,
     *     or undefined if no results were returned.
     * @throws DataStoreError
     *    Thrown if the query could not be successfully executed.
     */
    async execute(query) {
        return super.execute(query);
    }
}
/**
 * Main provides CLI access to certain features of the datastore-core-node SDK.
 *
 * Usage:
 *    npm run dev-cli
 *       --command=<s3 | sql>
 *       --s3_bucket=<S3_BUCKET>
 *       --s3_key=<S3_KEY>
 *       --sql=<SQL_COMMAND>
 */
class Main {
    static command = process.env.MAIN_COMMAND;
    static sql = process.env.MAIN_SQL ?? "SELECT version();";
    static s3Bucket = process.env.MAIN_S3_BUCKET ?? "";
    static s3Key = process.env.MAIN_S3_KEY ?? "";
    /**
     * Execute the appropriate command.
     */
    static execute() {
        switch (Main.command) {
            case "s3":
                Main.retrieveS3Object();
                break;
            case "sql":
                Main.executeSql(Main.sql);
                break;
            default:
                break;
        }
    }
    /**
     * Executes SQL commands within the PostgreSQL database configured via OS
     * environment variables.
     *
     * Usage:
     *    npm run dev-cli
     *       --command=sql
     *       --sql=<SQL_COMMAND>
     *
     * The following OS environment variables are used to configure the
     * PostgreSqlDatastore object:
     *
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
     *
     * @param sql The SQL to be executed within the PostgreSQL database.
     */
    static async executeSql(sql) {
        const datastore = new MainPostgreSqlDatastore();
        await datastore.connect();
        const resultSet = await datastore.execute(sql);
        console.log(JSON.stringify(resultSet));
        await datastore.disconnect();
    }
    /**
     * Retrieves an object stored in S3.
     *
     * Usage:
     *    npm run dev-cli
     *       --command=s3
     *       --s3_bucket=<S3_BUCKET>
     *       --s3_key=<S3_KEY>
     *
     * The following OS environment variables are used to configure the
     * S3DataStore object:
     *
     *    S3_REGION
     *       The AWS region where the S3 bucket resides.
     *    S3_ACCESS_KEY_ID
     *       The access key ID used to authenticate with AWS.
     *    S3_SECRET_ACCESS_KEY
     *       The  secret access key used to authenticate with AWS.
     *    S3_ENDPOINT
     *       The optional endpoint for accessing AWS S3.
     *    S3_FORCE_PATH_STYLE
     *       The optional flag that, if true, forces path style URLs rather than
     *       virtual hosted-style URLs.
     */
    static async retrieveS3Object() {
        const object = {
            bucket: Main.s3Bucket || "",
            key: Main.s3Key || "",
            objectType: "TEXT"
        };
        const dataStore = new S3DataStore();
        await dataStore.connect();
        const result = await dataStore.retrieve(object);
        console.log(JSON.stringify(result));
        await dataStore.disconnect();
    }
}
Main.execute();
//# sourceMappingURL=main.js.map