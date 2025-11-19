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
 * Unit tests for the constructs in src/datastore/DataStoreError.ts.
 */

import { DATASTORE_UNKNOWN_ERROR, DataStoreError } from "../../../src/datastore/DataStoreError";

describe("DataStoreError", () => {
  describe("constructor", () => {
    test("Constructor with no root cause has expected state", () => {
      const dataStoreError = new DataStoreError("prefix", DATASTORE_UNKNOWN_ERROR);
      expect(dataStoreError.message).toEqual("prefix:  Unknown Error");
      expect(dataStoreError.type).toBe(DATASTORE_UNKNOWN_ERROR);
      expect(dataStoreError.rootCause).toBeUndefined();
    });

    test("Constructor with root cause has expected state", () => {
      const rootCause = new Error("root cause");
      const dataStoreError = new DataStoreError("prefix", DATASTORE_UNKNOWN_ERROR, rootCause);
      expect(dataStoreError.message).toEqual("prefix:  Error - root cause");
      expect(dataStoreError.type).toBe(DATASTORE_UNKNOWN_ERROR);
      expect(dataStoreError.rootCause).toBe(rootCause);
    });
  });

  describe("createMessage", () => {
    test("Message with no root cause returns expected value", () => {
      const result = DataStoreError.createMessage("prefix", undefined);
      expect(result).toEqual("prefix:  Unknown Error");
    });

    test("Message with no root cause of type Error returns expected value", () => {
      const rootCause = new Error("root cause");
      const result = DataStoreError.createMessage("prefix", rootCause);
      expect(result).toEqual("prefix:  Error - root cause");
    });

    test("Message with no root cause of type AggregateError returns expected value", () => {
      const rootCause = new AggregateError([new Error("root cause #1"), new Error("root cause #2")]);
      const result = DataStoreError.createMessage("prefix", rootCause);
      expect(result).toEqual("prefix:  AggregateError - Error: root cause #1");
    });
  });
});
