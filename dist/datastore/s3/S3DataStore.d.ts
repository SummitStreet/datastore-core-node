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
 * The S3DataStore component provides access to data stored in AWS S3.
 */
import { S3Client, type S3ClientConfig } from "@aws-sdk/client-s3";
import DataStore from "../DataStore.ts";
import type { S3DataStoreConfiguration, S3DataStoreObject } from "./Types.ts";
/**
 * S3DataStore provides access to data stored in AWS S3.
 *
 * This type will make use of the following environment variables if a
 * configuration is not provided.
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
 *
 * Note: S3_ENDPOINT and S3_FORCE_PATH_STYLE are used when connecting to a
 * localstack instance.
 */
export default class S3DataStore<T> extends DataStore<S3DataStoreObject<T>> {
    protected static readonly REGION: string;
    protected static readonly ACCESS_KEY_ID: string;
    protected static readonly SECRET_ACCESS_KEY: string;
    protected static readonly ENDPOINT: string | undefined;
    protected static readonly FORCE_PATH_STYLE: boolean | undefined;
    protected static readonly defaultConfiguration: S3DataStoreConfiguration;
    protected configuration: S3DataStoreConfiguration;
    protected s3Client: S3Client | undefined;
    protected s3ClientConfig: S3ClientConfig;
    /**
     * Creates a new instance of S3DataStore.
     *
     * @param s3DataStoreConfiguration
     *    An optional S3DataStoreConfiguration object that, if provided, overrides
     *    the S3 configuration specified via OS environment variables.
     */
    constructor(s3DataStoreConfiguration?: S3DataStoreConfiguration);
    /**
     * Verifies that a valid connection has been established.
     *
     * @returns
     *    A Promise<void> that resolves once the connection has been validated.
     * @throws DataStoreError
     *    Thrown if the transaction resulted in an error.
     */
    connect(): Promise<void>;
    /**
     * Closes the connection to the underlying datastore.
     *
     * @returns
     *    A Promise<void> that resolves once the connection has been closed.
     */
    disconnect(): Promise<void>;
    /**
     * Creates an entity in the underlying datastore.  By default the object is
     * returned without insertion into the underlying datastore.  Subclasses
     * should implement type and database specific insertion logic.
     *
     * @param <T>
     *    The type of object to be created.
     * @param object
     *    An object of type T that will be persisted in the underlying datastore.
     *    he object should contain the state required to successfully create the
     *    corresponding entity.
     * @returns
     *    An object of type T that was persisted in the underlying datastore.
     * @throws DataStoreError
     *    Thrown if the transaction resulted in an error.
     */
    create(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>>;
    /**
     * Deletes an entity from the underlying datastore.  By default the object is
     * returned without deletion from the underlying datastore.  Subclasses should
     * implement type and database specific deletion logic.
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
    delete(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>>;
    /**
     * Retrieves an entity from the underlying datastore.  By default the object
     * is returned without accessing the underlying datastore.  Subclasses should
     * implement type and database specific retrieval logic.
     *
     * The manner in which the retrieved object is processed is determined by the
     * objectType property defined by the object.  If it is set to TEXT then the
     * body of the response is converted to a string before being assigned to the
     * object property.  If it is set to BINARY then the body of the response is
     * converted to a Uint8Array before being assigned to the object property.
     * Otherwise, if it is OBJECT then the body of the response is parsed as JSON.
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
    retrieve(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>>;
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
    update(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>>;
}
//# sourceMappingURL=S3DataStore.d.ts.map