"use strict";

/**
 * @class RomajiKanaConverter
 * @description ローマ字を半角カナの正規表現に変換するクラス。
 */
class RomajiKanaConverter {
    /**
     * ローマ字とカナのマッピング。
     * @type {object<string, string>}
     */
    static romajiKanaList = {
        a: "ｱ",
        i: "ｲ",
        u: "ｳ[ｳ]?",
        e: "ｴ",
        o: "ｵ[ｵｳ]?",
        ka: "ｶ",
        ki: "ｷ",
        ku: "ｸ[ｳ]?",
        ke: "ｹ",
        ko: "ｺ[ｵｳ]?",
        sa: "ｻ",
        si: "ｼ",
        shi: "ｼ",
        su: "ｽ[ｳ]?",
        se: "ｾ",
        so: "ｿ[ｵｳ]?",
        ta: "ﾀ",
        ti: "ﾁ",
        chi: "ﾁ",
        tu: "ﾂ[ｳ]?",
        tsu: "ﾂ[ｳ]?",
        te: "ﾃ",
        to: "ﾄ[ｵｳ]?",
        na: "ﾅ",
        ni: "ﾆ",
        nu: "ﾇ[ｳ]?",
        ne: "ﾈ",
        no: "ﾉ[ｵｳ]?",
        ha: "ﾊ",
        hi: "ﾋ",
        hu: "ﾌ[ｳ]?",
        fu: "ﾌ[ｳ]?",
        he: "ﾍ",
        ho: "ﾎ[ｵｳ]?",
        ma: "ﾏ",
        mi: "ﾐ",
        mu: "ﾑ[ｳ]?",
        me: "ﾒ",
        mo: "ﾓ[ｵｳ]?",
        ya: "ﾔ",
        yu: "ﾕ[ｳ]?",
        yo: "ﾖ",
        ra: "ﾗ",
        ri: "ﾘ",
        ru: "ﾙ[ｳ]?",
        re: "ﾚ",
        ro: "ﾛ[ｵｳ]?",
        wa: "ﾜ",
        wo: "ｦ",

        za: "ｻﾞ",
        zi: "ｼﾞ",
        ji: "ｼﾞ",
        zu: "ｽﾞ[ｳ]?",
        ze: "ｾﾞ",
        zo: "ｿﾞ[ｵｳ]?",
        ga: "ｶﾞ",
        gi: "ｷﾞ",
        gu: "ｸﾞ[ｳ]?",
        ge: "ｹﾞ",
        go: "ｺﾞ[ｵｳ]?",
        da: "ﾀﾞ",
        di: "ﾁﾞ",
        du: "ﾂﾞ[ｳ]?",
        de: "ﾃﾞ",
        do: "ﾄﾞ[ｵｳ]?",
        ba: "ﾊﾞ",
        bi: "ﾋﾞ",
        bu: "ﾌﾞ[ｳ]?",
        be: "ﾍﾞ",
        bo: "ﾎﾞ[ｵｳ]?",
        pa: "ﾊﾟ",
        pi: "ﾋﾟ",
        pu: "ﾌﾟ[ｳ]?",
        pe: "ﾍﾟ",
        po: "ﾎﾟ[ｵｳ]?",
        vu: "ｳﾞ",

        wi: "ｳｨ",
        we: "ｳｪ",
        kya: "ｷｬ",
        kyu: "ｷｭ[ｳ]?",
        kyo: "ｷｮ[ｵｳ]?",
        gya: "ｷﾞｬ",
        gyu: "ｷﾞｭ[ｳ]?",
        gyo: "ｷﾞｮ[ｵｳ]?",
        sha: "ｼｬ",
        sya: "ｼｬ",
        shu: "ｼｭ[ｳ]?",
        syu: "ｼｭ[ｳ]?",
        sho: "ｼｮ[ｵｳ]?",
        syo: "ｼｮ[ｵｳ]?",
        she: "ｼｪ",
        ja: "ｼﾞｬ",
        ju: "ｼﾞｭ[ｳ]?",
        jo: "ｼﾞｮ[ｵｳ]?",
        je: "ｼﾞｪ",
        cha: "ﾁｬ",
        chu: "ﾁｭ[ｳ]?",
        cho: "ﾁｮ[ｵｳ]?",
        che: "ﾁｪ",
        dya: "ﾁﾞｬ",
        dyu: "ﾁﾞｭ[ｳ]?",
        dyo: "ﾁﾞｮ[ｵｳ]?",
        nya: "ﾆｬ",
        nyu: "ﾆｭ[ｳ]?",
        nyo: "ﾆｮ[ｵｳ]?",
        hya: "ﾋｬ",
        hyu: "ﾋｭ[ｳ]?",
        hyo: "ﾋｮ[ｵｳ]?",
        bya: "ﾋﾞｬ",
        byu: "ﾋﾞｭ[ｳ]?",
        byo: "ﾋﾞｮ[ｵｳ]?",
        pya: "ﾋﾟｬ",
        pyu: "ﾋﾟｭ[ｳ]?",
        pyo: "ﾋﾟｮ[ｵｳ]?",
        mya: "ﾐｬ",
        myu: "ﾐｭ[ｳ]?",
        myo: "ﾐｮ[ｵｳ]?",
        rya: "ﾘｬ",
        ryu: "ﾘｭ[ｳ]?",
        ryo: "ﾘｮ[ｵｳ]?",
        va: "ｳﾞｧ",
        vi: "ｳﾞｨ",
        ve: "ｳﾞｪ",
    };

    /**
     * 子音とカナの正規表現マッピング。
     * @type {object<string, string>}
     */
    static consonants = {
        k: "[ｶｷｸｹｺ][^ﾞﾟ]?",
        g: "[ｶｷｸｹｺ]ﾞ",
        s: "[ｻｼｽｾｿ][^ﾞﾟ]?",
        z: "[ｻｼｽｾｿ]ﾞ",
        j: "ｼﾞ[ｬｭｮｪ]?",
        t: "[ﾀﾁﾂﾃﾄ][^ﾞﾟ]?",
        c: "ﾁ[ｬｭｮｪ]?",
        d: "[ﾀﾁﾂﾃﾄ]ﾞ",
        n: "[ﾅﾆﾇﾈﾉ][^ﾞﾟ]?",
        h: "[ﾊﾋﾌﾍﾎ][^ﾞﾟ]?",
        b: "[ﾊﾋﾌﾍﾎ]ﾞ",
        p: "[ﾊﾋﾌﾍﾎ]ﾟ",
        m: "[ﾏﾐﾑﾒﾓ][^ﾞﾟ]?",
        y: "[ﾔﾕﾖ][^ﾞﾟ]?",
        r: "[ﾗﾘﾙﾚﾛ][^ﾞﾟ]?",
        w: "[ﾜｦ][^ﾞﾟ]?",
        v: "ｳﾞ",
    };

    /**
     * パフォーマンス向上のため、キーをあらかじめ長い順にソートしたリスト。
     * @private
     * @type {Array<string>}
     */
    static #sortedRomajiKeys = Object.keys(RomajiKanaConverter.romajiKanaList).sort((a, b) => b.length - a.length);

    /**
     * 文字列末尾の濁音・半濁音関連の正規表現を削除するヘルパーメソッド。
     * @private
     * @static
     * @param {string} text - 対象のテキスト。
     * @returns {string} 変換後のテキスト。
     */
    static #removeTrailingRegex(text) {
        return text.replace(/\[\^ﾞﾟ\]\?$/, "");
    }

    /**
     * ローマ字の文字列を半角カナの正規表現に変換します。
     * @static
     * @param {string} romajiText - 変換するローマ字の文字列。
     * @returns {string} 変換後の半角カナの正規表現文字列。
     */
    static convert(romajiText) {
        let buff = romajiText.toLowerCase();
        let result = "";
        let lastRomajiChar = null; // 直前のローマ字の最後の文字を記録

        const vowels = "aiueo";

        while (buff.length > 0) {
            // 1. romajiKanaList に基づく変換 (最長一致)
            let matched = false;
            for (const romaji of RomajiKanaConverter.#sortedRomajiKeys) {
                if (buff.startsWith(romaji)) {
                    result = RomajiKanaConverter.#removeTrailingRegex(result);
                    result += RomajiKanaConverter.romajiKanaList[romaji];
                    lastRomajiChar = romaji.slice(-1); // マッチしたローマ字の最後の文字を記録
                    buff = buff.substring(romaji.length);
                    matched = true;
                    break;
                }
            }
            if (matched) continue;

            const char = buff[0];
            const nextChar = buff.length > 1 ? buff[1] : null;

            // 2. 'n' -> 'ン' の処理
            if (char === "n") {
                // 「ﾝ」が連続しないようにする
                if (lastRomajiChar !== null && vowels.includes(lastRomajiChar)) {
                    if (!result.endsWith("ﾝ")) {
                        result = RomajiKanaConverter.#removeTrailingRegex(result);
                        result += "ﾝ";
                    }
                } else {
                    // 直前の文字が子音の場合 -> ナ行音の可能性
                    result = RomajiKanaConverter.#removeTrailingRegex(result);
                    result += "[ﾅﾆﾇﾈﾉ][^ﾞﾟ]?"; // 子音としてのn
                }
                lastRomajiChar = char;
                buff = buff.substring(1);
                continue;
            }

            // 3. 促音の処理 (子音の連続)
            if (nextChar && char === nextChar && RomajiKanaConverter.consonants[char]) {
                result = RomajiKanaConverter.#removeTrailingRegex(result);
                result += "ｯ";
                lastRomajiChar = char;
                buff = buff.substring(1); // 1文字分だけ進める
                continue;
            }

            // 4. 子音のみの処理
            if (RomajiKanaConverter.consonants[char]) {
                result = RomajiKanaConverter.#removeTrailingRegex(result);
                result += RomajiKanaConverter.consonants[char];
                lastRomajiChar = char;
                buff = buff.substring(1);
                continue;
            }

            // 5. どのルールにも一致しない文字はそのまま追加
            result += char;
            lastRomajiChar = char;
            buff = buff.substring(1);
        }

        return result;
    }
}