"use strict";

/**
 * 検索条件を表すクラス
 */
class SearchCondition {
    /**
     * @type {string} 検索キーワード
     */
    #searchWord;
    /**
     * @returns {string} 検索キーワード
     */
    get searchWord() {
        return this.#searchWord;
    }

    /**
     * @type {string} 比較に使用する文字列
     */
    #comparedWord;
    /**
     * @type {RegExp} 検索に使用する正規表現
     */
    #regexp;
    /**
     * @type {import("./matcher").Matcher} 検索方法
     */
    #matcher;

    /**
     * @param {string} searchWord 検索キーワード
     * @param {import("./matcher").Matcher | string} matcher 検索方法
     */
    constructor(searchWord, matcher) {
        this.#searchWord = searchWord;

        if (typeof matcher === "string") {
            this.#matcher = Matcher.create(matcher);
        } else if (typeof matcher === "object" && matcher !== null && matcher.name) {
            this.#matcher = matcher;
        } else {
            throw new TypeError("Invalid matcher provided to SearchCondition");
        }

        // 正規表現用の文字列を取得
        let regexpWord = this.isAlphabet(this.#searchWord) // ローマ字かどうか
            ? RomajiKanaConverter.convert(this.#searchWord) // ローマ字なら半角カナに変換
            : this.#searchWord.replace(/[?？]/g, "."); // ローマ字でないなら?,？を.に変換

        this.#comparedWord = this.#getComparedWord(regexpWord);
        this.#regexp = this.#getRegExp(regexpWord);
    }

    /**
     * 検索文字列として使用可能な判定方法ならtrueを返す
     * @param {number} requiredLengthAsSearchWord 検索キーワードとして必要な文字数
     * @returns {boolean}
     */
    isSearchable(requiredLengthAsSearchWord) {
        return requiredLengthAsSearchWord <= this.#comparedWord.length && (this.#matcher === Matcher.PREFIX_MATCH || this.#matcher === Matcher.EXACT_MATCH);
    }

    /**
     * 住所情報の方が小さければ-1、検索文字列の方が小さければ1、等しいなら0を返す
     * @param {string} addressItem 住所情報
     * @returns {-1 | 0 | 1}
     */
    compare(addressItem) {
        let length = Math.min(addressItem.length, this.#comparedWord.length);

        for (let i = 0; i < length; i++) {
            let cmp = addressItem[i] === this.#comparedWord[i] ? 0 : addressItem[i] < this.#comparedWord[i] ? -1 : 1;
            if (cmp) {
                return cmp;
            }
        }
        return 0;
    }

    /**
     * 住所情報が検索文字列にマッチすればtrueを返す
     * @param {string} addressItem 住所情報
     * @returns {boolean}
     */
    match(addressItem) {
        return this.#searchWord === "" || this.#regexp.test(addressItem);
    }

    /**
     * 検索ワードが設定されているならtrueを返す。
     * @returns {boolean}
     */
    exists() {
        return this.#searchWord.length > 0;
    }

    /**
     * 検索ワードを開始インデックスと長さを切り取り、切り取った文字列で新たなSearchTermインスタンスを生成する。
     * @param {import("./matcher").Matcher | string} matcher 検索方法
     * @param {number} start 開始インデックス
     * @param {number} length 長さ
     * @returns {SearchCondition}
     */
    subSearchCondition(matcher, start, length) {
        if (typeof matcher === "string") {
            matcher = Matcher.create(matcher);
        } else if (typeof matcher === "object" && matcher !== null && matcher.name) {
            matcher = matcher;
        } else {
            throw new TypeError("Invalid matcher provided to SearchCondition");
        }

        let subWord = this.#searchWord.substring(start, length);
        return new SearchCondition(subWord, matcher);
    }

    /**
     * 引数の文字が英数字ならtrueを返す。
     * @param {string | undefined} text 判定する文字列
     * @returns {boolean}
     */
    isAlphabet(text) {
        const targetText = text ?? this.#searchWord;
        // 半角アルファベットで始まっているかチェック
        return /^[a-zA-Z]/.test(targetText);
    }

    /**
     * 検索文字列を比較用の文字列に変換する
     * @param {string} searchWord 検索キーワード
     * @returns {string}
     * @private
     */
    #getComparedWord(searchWord) {
        // 曖昧な文字はすべて?に変換して比較時には無視するようにする
        let compareWord = searchWord.replace(/[.ヶケ？[{\\]/g, "?");
        // ?以降は比較しない
        let idx = compareWord.indexOf("?");
        if (idx >= 0) {
            compareWord = compareWord.substring(0, idx);
        }
        return compareWord;
    }

    /**
     * 検索文字列を検索方法に応じた正規表現に変換する
     * @param {string} searchWord 検索キーワード
     * @returns {RegExp}
     * @private
     */
    #getRegExp(searchWord) {
        // 特殊文字をエスケープする
        let regexpWord = searchWord.replace(/([()\\])/g, "\\$1");
        // ケとヶを両方にヒットするように変換
        regexpWord = regexpWord.replace(/[ヶケ]/g, "[ヶケ]");
        // 数値を全角と半角にヒットするよう変換
        //regexpWord = regexpWord.replace(/[0０]/g, "[0０]");
        // 検索方法に合わせて変換
        return this.#matcher.createRegExp(regexpWord);
    }
}
