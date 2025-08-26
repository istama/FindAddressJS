"use strict";

/**
 * @class InMemoryAddressRepository
 * @description 住所データをメモリ内に保持し、検索機能を提供するリポジトリクラス。
 */
class InMemoryAddressRepository {
    #fullAddressList;
    #kenList;
    #kenYomiList;
    #cityList;
    #cityYomiList;
    #townList;
    #townYomiList;

    /**
     * @constructor
     * @param {Array<object>} fullAddressList - 全住所のリスト。
     * @param {Array<object>} kenList - 都道府県のリスト。
     * @param {Array<object>} kenYomiList - 都道府県の読み仮名のリスト。
     * @param {Array<object>} cityList - 市区町村のリスト。
     * @param {Array<object>} cityYomiList - 市区町村の読み仮名のリスト。
     * @param {Array<object>} townList - 町域のリスト。
     * @param {Array<object>} townYomiList - 町域の読み仮名のリスト。
     */
    constructor(fullAddressList, kenList, kenYomiList, cityList, cityYomiList, townList, townYomiList) {
        this.#fullAddressList = fullAddressList;
        this.#kenList = kenList;
        this.#kenYomiList = kenYomiList;
        this.#cityList = cityList;
        this.#cityYomiList = cityYomiList;
        this.#townList = townList;
        this.#townYomiList = townYomiList;
    }

    /**
     * 住所を検索します。
     * @param {SearchCondition} searchCondition - SearchConditionオブジェクトを含む検索条件。
     * @returns {Array<object>} 検索結果の住所オブジェクトの配列。
     */
    search(searchCondition) {
        if (!searchCondition) {
            throw new TypeError("searchCondition is null or undefined");
        }

        // 検索方法を取得する
        const searcher = this.#getSearcher(searchCondition);

        if (searcher) {
            return Array.from(searcher.call(this, searchCondition));
        } else {
            return [];
        }
    }

    /**
     * 検索条件に最適な検索戦略（メソッド）を返します。
     * @private
     * @param {SearchCondition} searchCondition - SearchConditionオブジェクトを含む検索条件。
     * @returns {Function|undefined} 検索を実行するメソッド。
     */
    #getSearcher(searchCondition) {
        if (searchCondition.zipcode.isSearchable(4)) {
            return this.#searchByZipcode;
        }
        if (searchCondition.town.isSearchable(1)) {
            return this.#searchByTown;
        }
        if (searchCondition.city.isSearchable(1)) {
            return this.#searchByCity;
        }
        if (searchCondition.ken.isSearchable(1)) {
            return this.#searchByKen;
        }
        if (searchCondition.zipcode.isSearchable(1)) {
            return this.#searchByZipcode;
        }
        if (searchCondition.zipcode.exists() || searchCondition.ken.exists() || searchCondition.city.exists() || searchCondition.town.exists()) {
            return this.#searchByScanningAll;
        }
        return undefined;
    }

    /**
     * 郵便番号で住所を検索します。
     * @private
     * @param {SearchCondition} searchCondition - 検索条件。
     * @param {Array<SearchCondition>} [zipcodeSearchConditionList] - 郵便番号の検索条件リスト。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    *#searchByZipcode(searchCondition, zipcodeSearchConditionList) {
        // 検索する郵便番号リストが空なら検索条件の郵便番号をリストに加える
        if (!zipcodeSearchConditionList || zipcodeSearchConditionList.length === 0) {
            zipcodeSearchConditionList = [];
            zipcodeSearchConditionList.push(searchCondition.zipcode);
        }

        // 郵便番号順にソート
        zipcodeSearchConditionList.sort((a, b) => {
            return a.searchWord < b.searchWord ? -1 : a.searchWord > b.searchWord ? 1 : 0;
        });

        for (let zipcode of zipcodeSearchConditionList) {
            yield* this.#searchForAddress(searchCondition, zipcode);
        }
    }

    /**
     * 都道府県名で住所を検索します。
     * @private
     * @param {SearchCondition} searchCondition - 検索条件。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    #searchByKen(searchCondition) {
        if (searchCondition.ken.isAlphabet()) {
            return this.#searchBy(this.#kenYomiList, searchCondition, (data, condition) => {
                condition.ken.compare(data.kenYomi);
            });
        }
        return this.#searchBy(this.#kenList, searchCondition, (data, condition) => {
            condition.ken.compare(data.ken);
        });
    }

    /**
     * 市区町村名で住所を検索します。
     * @private
     * @param {SearchCondition} searchCondition - 検索条件。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    #searchByCity(searchCondition) {
        if (searchCondition.city.isAlphabet()) {
            return this.#searchBy(this.#cityYomiList, searchCondition, (data, condition) => {
                condition.city.compare(data.cityYomi);
            });
        }
        return this.#searchBy(this.#cityList, searchCondition, (data, condition) => {
            condition.city.compare(data.city);
        });
    }

    /**
     * 町域名で住所を検索します。
     * @private
     * @param {SearchCondition} searchCondition - 検索条件。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    #searchByTown(searchCondition) {
        if (searchCondition.town.isAlphabet()) {
            return this.#searchBy(this.#townYomiList, searchCondition, (data, condition) => {
                condition.town.compare(data.townYomi);
            });
        }
        return this.#searchBy(this.#townList, searchCondition, (data, condition) => {
            condition.town.compare(data.town);
        });
    }

    /**
     * 指定された住所項目リストを検索し、合致する郵便番号を持つ住所を検索します。
     * @private
     * @param {Array<object>} addressItemList - 検索対象の住所項目リスト。
     * @param {SearchCondition} searchCondition - 検索条件。
     * @param {Function} compare - 比較関数。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    #searchBy(addressItemList, searchCondition, compare) {
        let zipcodeSearchConditionList = this.#searchForZipcode(addressItemList, searchCondition, compare);
        return this.#searchByZipcode(searchCondition, zipcodeSearchConditionList);
    }

    /**
     * 全ての住所をスキャンして検索します。
     * @private
     * @param {SearchCondition} searchCondition - 検索条件。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    #searchByScanningAll(searchCondition) {
        let zipcodeSearchConditionList = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].map(zip => new SearchCondition(zip, Matcher.PREFIX_MATCH));
        return this.#searchByZipcode(searchCondition, zipcodeSearchConditionList);
    }

    /**
     * 郵便番号に一致する住所を検索します。
     * @private
     * @param {SearchCondition} searchCondition - 検索条件。
     * @param {SearchCondition} zipcodeSearchCondition - 郵便番号の検索条件。
     * @returns {Generator<object>} 見つかった住所オブジェクトをyieldします。
     */
    *#searchForAddress(searchCondition, zipcodeSearchCondition) {
        // 全住所データから郵便番号が一致するデータのインデックスをバイナリサーチで検索
        // 検索する郵便番号は7桁とは限らないため、見つかったデータが一致する全てのデータの中の先頭のデータとは限らない
        let idx = this.#binarySearch2(this.#fullAddressList, zipcodeSearchCondition, (data, condition) => condition.compare(data.zipcode));
        if (idx === -1) {
            return;
        }

        // 見つかったインデックスから郵便番号が一致しなくなるまでデータを15インデックスずつ遡っていく
        let failIndex = -1;
        let i = idx - 15 >= 0 ? idx - 15 : 0;
        for (; i >= 0; i -= 15) {
            if (zipcodeSearchCondition.compare(this.#fullAddressList[i].zipcode) !== 0) {
                failIndex = i;
                break;
            }
        }

        // 郵便番号が一致する最初のインデックスを見つける
        let findIndex = -1;
        for (let i = failIndex + 1; i < this.#fullAddressList.length; i++) {
            if (zipcodeSearchCondition.compare(this.#fullAddressList[i].zipcode) === 0) {
                findIndex = i;
                break;
            }
        }
        if (findIndex === -1) {
            return;
        }

        // 検索文字列がローマ字か全角文字かでプロパティ名を変える
        let kenPropertyName = searchCondition.ken.isAlphabet() ? "kenYomi" : "ken";
        let cityPropertyName = searchCondition.city.isAlphabet() ? "cityYomi" : "city";
        let townPropertyName = searchCondition.town.isAlphabet() ? "townYomi" : "town";

        for (let i = findIndex; i < this.#fullAddressList.length; i++) {
            let address = this.#fullAddressList[i];
            // 住所データの郵便番号が一致しなくなったらループを抜ける
            if (zipcodeSearchCondition.compare(address.zipcode) !== 0) {
                break;
            }

            // 住所データが検索ワードに一致するか
            if (
                searchCondition.zipcode.match(address.zipcode) &&
                searchCondition.ken.match(address[kenPropertyName]) &&
                searchCondition.city.match(address[cityPropertyName]) &&
                searchCondition.town.match(address[townPropertyName])
            ) {
                yield address;
            }
        }
    }

    /**
     * 住所項目リストから郵便番号を検索します。
     * @private
     * @param {Array<object>} addressItemList - 検索対象の住所項目リスト。
     * @param {SearchCondition} searchCondition - 検索条件。
     * @param {Function} compare - 比較関数。
     * @returns {Array<SearchCondition>} 見つかった郵便番号の検索条件リスト。
     */
    #searchForZipcode(addressItemList, searchCondition, compare) {
        // 二分探索で最初にヒットした要素のインデックスを取得
        let idx = this.#binarySearch2(addressItemList, searchCondition, compare);
        //this.#logger.append("idx: " + idx);
        if (idx === -1) {
            return [];
        }

        let zipcodeSet = new Set();
        // 検索条件の郵便番号から上３桁を切り出した検索ワードを取得する
        let searchConditionZipcodeHead = searchCondition.zipcode.subSearchCondition(Matcher.PREFIX_MATCH, 0, 3);

        // 最初にヒットしたインデックスの前後の要素から検索条件にあてはまるものを取得する
        let ranges = [this.#range(idx - 1, 0), this.#range(idx, addressItemList.length)];
        for (let range of ranges) {
            for (let i of range) {
                if (i < 0) continue;

                let address = addressItemList[i];
                if (compare(address, searchCondition) !== 0) {
                    break;
                }
                for (let zipcode of address.zipcodeSet) {
                    // 郵便番号上３桁の検索ワードと一致するか
                    if (searchConditionZipcodeHead.match(zipcode)) {
                        zipcodeSet.add(zipcode);
                    }
                }
            }
        }
        return Array.from(zipcodeSet).map(zip => new SearchCondition(zip, Matcher.PREFIX_MATCH));
    }

    /**
     * 配列を二分探索します。
     * @private
     * @param {Array<any>} array - 検索対象の配列。
     * @param {any} x - 検索する値。
     * @param {Function} compare - 比較関数。
     * @returns {number} 見つかった要素のインデックス。見つからない場合は-1。
     */
    #binarySearch2(array, x, compare) {
        let start = 0;
        let end = array.length - 1;

        while (start <= end) {
            let mid = Math.floor((start + end) / 2);

            let cmp = compare(array[mid], x);
            if (cmp === 0) {
                return mid;
            } else if (cmp === -1) {
                start = mid + 1;
            } else {
                end = mid - 1;
            }
        }
        return -1;
    }

    /**
     * 指定された範囲の数値のジェネレータを返します。
     * @private
     * @param {number} a - 開始数値。
     * @param {number} b - 終了数値。
     * @returns {Generator<number>} 数値のジェネレータ。
     */
    *#range(a, b) {
        if (a <= b) {
            for (let i = a; i <= b; i++) yield i;
        } else {
            for (let i = a; i >= b; i--) yield i;
        }
    }
}
