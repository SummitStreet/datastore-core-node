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
 * The Types component defines the constructs that assist with datastore-centric
 * operations in AWS S3.
 */
/**
 * Defines the parameters used to configure a S3DataStore object.  Note:
 * endpoint and forcePathStyle are used when connecting to a localstack
 * instance.
 */
export interface S3DataStoreConfiguration {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    endpoint?: string;
    forcePathStyle?: boolean;
}
/**
 * Defines the types of S3 objects that are stored in AWS S3.
 */
export type S3DataStoreObjectType = "OBJECT" | "TEXT" | "BINARY";
/**
 * Defines the state of an AWS S3 object.
 */
export interface S3DataStoreObject<T> {
    bucket: string;
    key: string;
    objectType: S3DataStoreObjectType;
    object?: T;
}
//# sourceMappingURL=Types.d.ts.map