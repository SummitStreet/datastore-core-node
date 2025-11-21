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
 * The DataStore component defines the APIs required to perform data query,
 * data manipulation, and data control operations within an underlying
 * datastore.
 */
/**
 * Specifies the APIs required to perform data query, data manipulation, and
 * data control operations within an underlying datastore.
 */
export default class DataStore {
    static name = "DataStore";
    /**
     * Constructs a new instance of the DataStore class.
     */
    constructor() { }
    /**
     * Creates an entity in the underlying datastore.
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
    async create(object) {
        return new Promise(resolve => {
            resolve(object);
        });
    }
    /**
     * Deletes an entity from the underlying datastore.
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
    async delete(object) {
        return new Promise(resolve => {
            resolve(object);
        });
    }
    /**
     * Retrieves an entity from the underlying datastore.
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
    async retrieve(object) {
        return new Promise(resolve => {
            resolve(object);
        });
    }
    /**
     * Updates an entity in the underlying datastore.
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
    async update(object) {
        return new Promise(resolve => {
            resolve(object);
        });
    }
}
//# sourceMappingURL=DataStore.js.map