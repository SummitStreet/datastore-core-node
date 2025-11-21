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
 * Defines all module exports.
 */

import DataStore from "./datastore/DataStore.ts";
import {
  DATASTORE_COMMAND_ERROR,
  DATASTORE_CONNECTION_ERROR,
  DATASTORE_CREATE_ERROR,
  DATASTORE_DELETE_ERROR,
  DATASTORE_RETRIEVE_ERROR,
  DATASTORE_UNKNOWN_ERROR,
  DATASTORE_UPDATE_ERROR,
  DataStoreError,
  type DataStoreErrorType
} from "./datastore/DataStoreError.ts";
import PostgreSqlDataStore from "./datastore/postgres/PostgreSqlDataStore.ts";
import type { PostgreSqlDataStoreConfiguration } from "./datastore/postgres/Types.ts";
import S3DataStore from "./datastore/s3/S3DataStore.ts";
import type { S3DataStoreConfiguration, S3DataStoreObject, S3DataStoreObjectType } from "./datastore/s3/Types.ts";

export {
  DataStore,
  DATASTORE_COMMAND_ERROR,
  DATASTORE_CONNECTION_ERROR,
  DATASTORE_CREATE_ERROR,
  DATASTORE_DELETE_ERROR,
  DATASTORE_RETRIEVE_ERROR,
  DATASTORE_UNKNOWN_ERROR,
  DATASTORE_UPDATE_ERROR,
  DataStoreError,
  type DataStoreErrorType,
  PostgreSqlDataStore,
  type PostgreSqlDataStoreConfiguration,
  S3DataStore,
  type S3DataStoreConfiguration,
  type S3DataStoreObject,
  type S3DataStoreObjectType
};
