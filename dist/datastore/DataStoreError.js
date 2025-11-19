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
 * The DataStoreError component defines the types used to convey datastore-
 * centric errors.
 */
/**
 * Defines datastore-specific error types.
 */
export const DATASTORE_UNKNOWN_ERROR = 0;
export const DATASTORE_CONNECTION_ERROR = 1;
export const DATASTORE_COMMAND_ERROR = 2;
export const DATASTORE_CREATE_ERROR = 2;
export const DATASTORE_DELETE_ERROR = 3;
export const DATASTORE_RETRIEVE_ERROR = 4;
export const DATASTORE_UPDATE_ERROR = 5;
/**
 * The DataStoreError describes errors that occur in a DataStore.
 */
export class DataStoreError extends Error {
    type;
    rootCause;
    /**
     * Creates a new instance of DataStoreError.
     *
     * @param prefix
     *    The prefix of the Error message.
     * @param type
     *    The type of error that occurred.
     * @param rootCause
     *    Defines the Error or other throwable that was the root cause of the
     *    DataStoreError.
     */
    constructor(prefix, type, rootCause) {
        super(DataStoreError.createMessage(prefix, rootCause));
        this.type = type;
        this.rootCause = rootCause;
        // Required to extend built-in class.
        Object.setPrototypeOf(this, DataStoreError.prototype);
    }
    /**
     * Creates the message reported by the DataStoreError object.
     *
     * @param prefix
     *    The prefix of the message, typically the class and method where the
     *    error occurred.
     * @param rootCause
     *    Defines the Error object or other throwable that was the root cause of
     *    the DataStoreError object.
     * @returns
     *    A string containing the message stored in the DataStoreError object.
     */
    static createMessage(prefix, rootCause) {
        let message = "";
        switch (rootCause?.constructor.name) {
            case "AggregateError":
                message = rootCause.errors[0];
                break;
            case "Error":
            case "DatabaseError":
            default:
                message = rootCause?.message || rootCause?.toString() || "Unknown Error";
                break;
        }
        return `${prefix}:  ${rootCause ? rootCause?.constructor.name + " - " : ""}${message}`;
    }
    /**
     * Converts an DataStoreError to a string.
     *
     * @returns A string representation of a DataStoreError.
     */
    toString() {
        switch (this.rootCause?.constructor.name) {
            case "AggregateError":
                return `${this.message}\n${this.rootCause.errors[0].stack}`;
            case "Error":
            case "DatabaseError":
            default:
                return `${this.message}\n${this.rootCause?.stack}`;
        }
        return super.toString();
    }
}
//# sourceMappingURL=DataStoreError.js.map