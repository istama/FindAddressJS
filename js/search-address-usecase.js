"use strict";

/**
 * @class SearchAddressUseCase
 * @description 住所検索のユースケースクラス。
 */
class SearchAddressUseCase {
    #addressDatabase;

    /**
     * @constructor
     * @param {InMemoryAddressRepository} addressDatabase - 住所データベースのリポジトリ。
     */
    constructor(addressDatabase) {
        this.#addressDatabase = addressDatabase;
    }

    /**
     * 住所を検索します。
     * @param {object} searchCondition - 検索条件。
     * @param {string} searchCondition.zipcode - 郵便番号。
     * @param {string} searchCondition.ken - 都道府県。
     * @param {string} searchCondition.kenMatcher - 都道府県のマッチャー。
     * @param {string} searchCondition.city - 市区町村。
     * @param {string} searchCondition.cityMatcher - 市区町村のマッチャー。
     * @param {string} searchCondition.town - 町域。
     * @param {string} searchCondition.townMatcher - 町域のマッチャー。
     * @returns {Array<object>} 検索結果の住所オブジェクトの配列。
     */
    execute(searchCondition) {
        const condition = {
            zipcode: new SearchCondition(searchCondition.zipcode, Matcher.PREFIX_MATCH),
            ken: new SearchCondition(searchCondition.ken, searchCondition.kenMatcher),
            city: new SearchCondition(searchCondition.city, searchCondition.cityMatcher),
            town: new SearchCondition(searchCondition.town, searchCondition.townMatcher),
        };

        return this.#addressDatabase.search(condition);
    }
}