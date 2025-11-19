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

import { GetObjectCommand, type GetObjectCommandInput, S3Client, type S3ClientConfig } from "@aws-sdk/client-s3";

import DataStore from "../DataStore.ts";
import { DATASTORE_CONNECTION_ERROR, DATASTORE_RETRIEVE_ERROR, DataStoreError } from "../DataStoreError.ts";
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
  protected static readonly REGION: string = process.env.S3_REGION || "";
  protected static readonly ACCESS_KEY_ID: string = process.env.S3_ACCESS_KEY_ID || "";
  protected static readonly SECRET_ACCESS_KEY: string = process.env.S3_SECRET_ACCESS_KEY || "";
  protected static readonly ENDPOINT: string | undefined = process.env.S3_ENDPOINT || undefined;
  protected static readonly FORCE_PATH_STYLE: boolean | undefined =
    process.env.S3_FORCE_PATH_STYLE !== undefined ? Boolean(process.env.S3_FORCE_PATH_STYLE) : undefined;

  protected static readonly defaultConfiguration: S3DataStoreConfiguration = {
    region: S3DataStore.REGION || "",
    accessKeyId: S3DataStore?.ACCESS_KEY_ID || "",
    secretAccessKey: S3DataStore?.SECRET_ACCESS_KEY || "",
    endpoint: S3DataStore.ENDPOINT,
    forcePathStyle: S3DataStore.FORCE_PATH_STYLE
  };

  protected configuration: S3DataStoreConfiguration = S3DataStore.defaultConfiguration;
  protected s3Client: S3Client | undefined;
  protected s3ClientConfig: S3ClientConfig;

  /**
   * Creates a new instance of S3DataStore.
   *
   * @param s3DataStoreConfiguration
   *    An optional S3DataStoreConfiguration object that, if provided, overrides
   *    the S3 configuration specified via OS environment variables.
   */
  constructor(s3DataStoreConfiguration?: S3DataStoreConfiguration) {
    super();

    if (s3DataStoreConfiguration) {
      this.configuration = s3DataStoreConfiguration;
    }

    this.s3ClientConfig = {
      region: this.configuration.region,
      credentials: {
        accessKeyId: this.configuration.accessKeyId,
        secretAccessKey: this.configuration.secretAccessKey
      }
    };

    if (this.configuration.endpoint !== undefined) {
      this.s3ClientConfig.endpoint = this.configuration.endpoint;
    }

    if (this.configuration.forcePathStyle !== undefined) {
      this.s3ClientConfig.forcePathStyle = this.configuration.forcePathStyle;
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
    if (this.s3Client == undefined) {
      try {
        this.s3Client = new S3Client(this.s3ClientConfig);
      } catch (error) {
        throw new DataStoreError("S3DataStore::connect()", DATASTORE_CONNECTION_ERROR, error as Error);
      }
    }
    return new Promise(resolve => resolve());
  }

  /**
   * Closes the connection to the underlying datastore.
   *
   * @returns
   *    A Promise<void> that resolves once the connection has been closed.
   */
  async disconnect(): Promise<void> {
    if (this.s3Client) {
      this.s3Client.destroy();
      this.s3Client = undefined;
    }
    return new Promise(resolve => resolve());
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
   *    he object should contain the state required to successfully create the
   *    corresponding entity.
   * @returns
   *    An object of type T that was persisted in the underlying datastore.
   * @throws DataStoreError
   *    Thrown if the transaction resulted in an error.
   */
  async create(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>> {
    return new Promise(resolve => {
      resolve(object);
    });
  }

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
  async delete(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>> {
    return new Promise(resolve => {
      resolve(object);
    });
  }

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
  async retrieve(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>> {
    const result: S3DataStoreObject<T> = {
      ...object
    };
    const getObjectCommandInput: GetObjectCommandInput = {
      Bucket: object.bucket,
      Key: object.key
    };
    try {
      const command = new GetObjectCommand(getObjectCommandInput);
      const getObjectCommandOutput = await this.s3Client?.send(command);
      if (getObjectCommandOutput?.Body) {
        switch (object.objectType) {
          case "TEXT": {
            const text = await getObjectCommandOutput.Body.transformToString();
            result.object = text as unknown as T;
            break;
          }
          case "BINARY": {
            const uint8Array = await getObjectCommandOutput.Body.transformToByteArray();
            result.object = uint8Array as unknown as T;
            break;
          }
          case "OBJECT": {
            const string = await getObjectCommandOutput.Body.transformToString();
            result.object = JSON.parse(string) as unknown as T;
            break;
          }
          default:
            break;
        }
      }
    } catch (error) {
      throw new DataStoreError("S3DataStore::retrieve()", DATASTORE_RETRIEVE_ERROR, error as Error);
    }
    return result;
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
  async update(object: S3DataStoreObject<T>): Promise<S3DataStoreObject<T>> {
    return new Promise(resolve => {
      resolve(object);
    });
  }
}
