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
 * Unit tests for the constructs in src/datastore/s3/S3DataStore.ts.
 */

import { S3Client } from "@aws-sdk/client-s3";
import fs from "fs";
import GeoJSON from "geojson";

import S3DataStore from "../../../../src/datastore/s3/S3DataStore.ts";
import { S3DataStoreConfiguration, S3DataStoreObject } from "../../../../src/datastore/s3/Types.ts";

class TestS3DataStore<T> extends S3DataStore<T> {
  static getDefaultConfiguration(): S3DataStoreConfiguration {
    return TestS3DataStore.defaultConfiguration;
  }
  getConfigurationProperty(): S3DataStoreConfiguration {
    return this.configuration;
  }

  getS3ClientProperty(): S3Client {
    return this.s3Client!;
  }
}

describe("S3DataStore", () => {
  const configuration: S3DataStoreConfiguration = {
    endpoint: "http://localhost:4566",
    forcePathStyle: true,
    region: "us-east-1",
    accessKeyId: "test-access-key-id",
    secretAccessKey: "test-secret-access-key"
  };

  const buffer = fs.readFileSync("./test/data/geojson.json");
  const geoJsonFeature = JSON.parse(buffer.toString()) as GeoJSON.Feature;
  const geoJsonFeatureS3DataStoreObject: S3DataStoreObject<GeoJSON.Feature> = {
    bucket: "datastore-core-node",
    key: "geojson.json",
    objectType: "OBJECT",
    object: geoJsonFeature
  };

  describe("constructor", () => {
    test("Instance without explicit configuration uses default configuration", () => {});
    const dataStore = new TestS3DataStore();
    expect(dataStore.getConfigurationProperty()).toEqual(TestS3DataStore.getDefaultConfiguration());
  });

  test("Instance with explicit configuration does not use default configuration", () => {
    const dataStore = new TestS3DataStore(configuration);
    expect(dataStore.getConfigurationProperty()).not.toEqual(TestS3DataStore.getDefaultConfiguration());
    expect(dataStore.getConfigurationProperty()).toEqual(configuration);
  });

  describe("connect", () => {
    test("Connect with valid configuration succeeds", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      expect(await dataStore.getS3ClientProperty().config.region()).toEqual(configuration.region);
      expect((await dataStore.getS3ClientProperty().config.credentials()).accessKeyId).toEqual(
        configuration.accessKeyId
      );
      expect((await dataStore.getS3ClientProperty().config.credentials()).secretAccessKey).toEqual(
        configuration.secretAccessKey
      );
      await dataStore.disconnect();
    });
  });

  describe("disconnect", () => {
    test("Disconnect with valid S3Client succeeds", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      expect(dataStore.getS3ClientProperty()).toBeDefined();
      await dataStore.disconnect();
      expect(dataStore.getS3ClientProperty()).toBeUndefined();
    });

    test("Disconnect with invalid S3Client succeeds", async () => {
      const dataStore = new TestS3DataStore(configuration);
      expect(dataStore.getS3ClientProperty()).toBeUndefined();
      await dataStore.disconnect();
      expect(dataStore.getS3ClientProperty()).toBeUndefined();
    });
  });

  describe("create", () => {
    test("Default implementation returns expected result", async () => {
      const dataStore = new S3DataStore<GeoJSON.Feature>(configuration);
      await dataStore.connect();
      await expect(async () => await dataStore.create(geoJsonFeatureS3DataStoreObject))
        .resolves.toBe(geoJsonFeatureS3DataStoreObject)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("delete", () => {
    test("Default implementation returns expected result", async () => {
      const dataStore = new S3DataStore<GeoJSON.Feature>(configuration);
      await dataStore.connect();
      await expect(async () => await dataStore.delete(geoJsonFeatureS3DataStoreObject))
        .resolves.toBe(geoJsonFeatureS3DataStoreObject)
        .then(async () => await dataStore.disconnect());
    });
  });

  describe("retrieve", () => {
    test("Retrieve object succeeds", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      const s3DataStoreObject: S3DataStoreObject<GeoJSON.Feature> = {
        bucket: "datastore-core-node",
        key: "geojson.json",
        objectType: "OBJECT"
      };
      const result = await dataStore.retrieve(s3DataStoreObject);
      expect(result.object).toEqual(JSON.parse(buffer.toString()));
      await dataStore.disconnect();
    });

    test("Retrieve object in invalid bucket fails", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      const s3DataStoreObject: S3DataStoreObject<GeoJSON.Feature> = {
        bucket: "test",
        key: "geojson.json",
        objectType: "OBJECT"
      };
      await expect(async () => await dataStore.retrieve(s3DataStoreObject))
        .rejects.toThrow("NoSuchBucket - The specified bucket does not exist")
        .then(async () => await dataStore.disconnect());
    });

    test("Retrieve object in invalid bucket fails", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      const s3DataStoreObject: S3DataStoreObject<GeoJSON.Feature> = {
        bucket: "datastore-core-node",
        key: "test.json",
        objectType: "OBJECT"
      };
      await expect(async () => await dataStore.retrieve(s3DataStoreObject))
        .rejects.toThrow("NoSuchKey - The specified key does not exist")
        .then(async () => await dataStore.disconnect());
    });

    test("Retrieve text succeeds", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      const s3DataStoreObject: S3DataStoreObject<GeoJSON.Feature> = {
        bucket: "datastore-core-node",
        key: "geojson.json",
        objectType: "TEXT"
      };
      const result = await dataStore.retrieve(s3DataStoreObject);
      expect(result.object).toEqual(buffer.toString());
      await dataStore.disconnect();
    });

    test("Retrieve binary succeeds", async () => {
      const dataStore = new TestS3DataStore(configuration);
      await dataStore.connect();
      const s3DataStoreObject: S3DataStoreObject<GeoJSON.Feature> = {
        bucket: "datastore-core-node",
        key: "geojson.json",
        objectType: "BINARY"
      };
      const result = await dataStore.retrieve(s3DataStoreObject);
      expect(result.object).toEqual(new Uint8Array(buffer));
      await dataStore.disconnect();
    });
  });

  describe("update", () => {
    test("Default implementation returns expected result", async () => {
      const dataStore = new S3DataStore<GeoJSON.Feature>(configuration);
      await dataStore.connect();
      await expect(async () => await dataStore.update(geoJsonFeatureS3DataStoreObject))
        .resolves.toBe(geoJsonFeatureS3DataStoreObject)
        .then(async () => await dataStore.disconnect());
    });
  });
});
