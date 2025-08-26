"use strict";

/**
 * @const
 * @type {object}
 * @description 検索方法を定義するEnumライクなオブジェクト。
 * 各マッチャーは、正規表現を生成する責務も担う。
 * Object.freeze()はオブジェクトのプロパティを変更不可にして返す。
 */
const Matcher = Object.freeze({
    /**
     * 前方一致。
     * @type {{name: string, createRegExp: function(string): RegExp}}
     */
    PREFIX_MATCH: {
        name: "prefixMatch",
        createRegExp: word => new RegExp(`^${word}`),
    },
    /**
     * 部分一致。
     * @type {{name: string, createRegExp: function(string): RegExp}}
     */
    PARTIAL_MATCH: {
        name: "partialMatch",
        createRegExp: word => new RegExp(word),
    },
    /**
     * 後方一致。
     * @type {{name: string, createRegExp: function(string): RegExp}}
     */
    BACKWARD_MATCH: {
        name: "backwardMatch",
        createRegExp: word => new RegExp(`${word}$`),
    },
    /**
     * 完全一致。
     * @type {{name: string, createRegExp: function(string): RegExp}}
     */
    EXACT_MATCH: {
        name: "exactMatch",
        createRegExp: word => new RegExp(`^${word}$`),
    },

    /**
     * 文字列から対応するMatcherオブジェクトを返します。
     * @param {string} matcherAsString - マッチャーを表す文字列。
     * @returns {object} Matcherオブジェクト。
     * @throws {TypeError} 無効な文字列が渡された場合。
     */
    create(matcherAsString) {
        switch (matcherAsString) {
            case "prefixMatch":
                return this.PREFIX_MATCH;
            case "partialMatch":
                return this.PARTIAL_MATCH;
            case "backwardMatch":
                return this.BACKWARD_MATCH;
            case "exactMatch":
                return this.EXACT_MATCH;
            default:
                throw new TypeError(`matcherAsString is invalid value. / ${matcherAsString}`);
        }
    },
});