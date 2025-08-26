"use strict";

/**
 * メインページのビューを管理するクラス
 * @typedef {object} AddressViewModel
 * @property {string} zipcode - 郵便番号
 * @property {string} fullAddress - 完全な住所
 * @property {string} fullYomi - 完全な読み仮名
 */
class MainPageView {
    #intervalId = null;

    /**
     * 住所検索イベントを各入力要素にバインドする
     * @param {EventListener} handler
     */
    bindSearchAddress(handler) {
        this.getZipcodeInputElement().addEventListener("input", handler);
        this.getKenInputElement().addEventListener("input", handler);
        this.getCityInputElement().addEventListener("input", handler);
        this.getTownInputElement().addEventListener("input", handler);

        this.getKenMatchingWaySelectElement().addEventListener("change", handler);
        this.getCityMatchingWaySelectElement().addEventListener("change", handler);
        this.getTownMatchingWaySelectElement().addEventListener("change", handler);
    }

    /**
     * Yahoo!地図で開く設定のイベントをバインドする
     * @param {EventListener} handler
     */
    bindSetToOpenPageToYahooMap(handler) {
        this.getYahooMapRadioButtonElement().addEventListener("change", handler);
    }

    /**
     * Googleマップで開く設定のイベントをバインドする
     * @param {EventListener} handler
     */
    bindSetToOpenPageToGoogleMap(handler) {
        this.getGoogleMapRadioButtonElement().addEventListener("change", handler);
    }

    /**
     * 郵便番号入力値を取得する
     * @returns {string}
     */
    getZipcode() {
        let input = this.getZipcodeInputElement();
        return input.value;
    }

    /**
     * 都道府県入力値を取得する
     * @returns {string}
     */
    getKen() {
        let input = this.getKenInputElement();
        return input.value;
    }

    /**
     * 選択されている都道府県の検索方法を取得する
     * @returns {string}
     */
    getSelectedKenMatchingWay() {
        let select = this.getKenMatchingWaySelectElement();
        return select.value;
    }

    /**
     * 市区町村入力値を取得する
     * @returns {string}
     */
    getCity() {
        let input = this.getCityInputElement();
        return input.value;
    }

    /**
     * 選択されている市区町村の検索方法を取得する
     * @returns {string}
     */
    getSelectedCityMatchingWay() {
        let select = this.getCityMatchingWaySelectElement();
        return select.value;
    }

    /**
     * 町域入力値を取得する
     * @returns {string}
     */
    getTown() {
        let input = this.getTownInputElement();
        return input.value;
    }

    /**
     * 選択されている町域の検索方法を取得する
     * @returns {string}
     */
    getSelectedTownMatchingWay() {
        let select = this.getTownMatchingWaySelectElement();
        return select.value;
    }

    /**
     * 住所リストをUIに描画する
     * @param {AddressViewModel[]} addressViewModels - 表示する住所情報のビューモデルの配列
     * @param {(fullAddress: string) => void} handler - 住所がダブルクリックされたときのイベントハンドラ
     */
    displayAddressList(addressViewModels, handler) {
        // 既存のタイマーがあればクリアする
        if (this.#intervalId) {
            clearInterval(this.#intervalId);
        }

        let i = 0;
        const chunkSize = 500;
        const resultTable = this.getResultTableDivElement();
        const resultColumns = resultTable.children;

        this.#intervalId = setInterval(() => {
            /*
             * DocumentFragmentについて
             * 複数の要素を直接DOMに追加していくと、追加の度にブラウザがレンダリングを再計算するため
             * パフォーマンスが低下することがある。
             * DocumentFragmentは、DOMに追加する要素を一時的に保持するためのオブジェクトで、
             * その要素を追加してもDOMの再計算は起こらない。
             * すべての要素をDocumentFragmentに追加した後、appendChildメソッドを呼び出すことで
             * まとめてDOMに追加することができる。
             * なお、DocumentFragmentをDOMに追加すると、その子ノードはDocumentFragmentから削除されDOMツリーに移動する。
             */
            const fragments = [document.createDocumentFragment(), document.createDocumentFragment(), document.createDocumentFragment()];

            const limit = Math.min(i + chunkSize, addressViewModels.length);
            for (; i < limit; i++) {
                const viewModel = addressViewModels[i];
                const { zipcode, fullAddress, fullYomi } = viewModel;

                fragments[0].appendChild(this.#createColumn(zipcode, "result-item", "dblclick", e => handler(fullAddress)));
                fragments[1].appendChild(this.#createColumn(fullAddress, "result-item", "dblclick", e => handler(fullAddress)));
                fragments[2].appendChild(this.#createColumn(fullYomi, "result-item", "dblclick", e => handler(fullAddress)));
            }

            for (let j = 0; j < fragments.length; j++) {
                resultColumns[j].appendChild(fragments[j]);
            }

            if (i >= addressViewModels.length) {
                clearInterval(this.#intervalId);
                this.#intervalId = null;
            }
        }, 50);
    }

    /**
     * 結果表示用のリスト項目を作成する
     * @param {string} value - 表示する値
     * @param {string} className - 適用するCSSクラス名
     * @param {string} eventName - 登録するイベント名
     * @param {EventListener} eventListener - 登録するイベントリスナー
     * @returns {HTMLLIElement}
     * @private
     */
    #createColumn(value, className, eventName, eventListener) {
        const li = document.createElement("li");
        li.className = className;
        li.addEventListener(eventName, eventListener);
        li.append(value);
        return li;
    }

    /**
     * 住所リストをクリアする
     */
    clearAddressList() {
        // 既存のタイマーがあればクリアする
        if (this.#intervalId) {
            clearInterval(this.#intervalId);
            this.#intervalId = null;
        }
        const e = this.getResultTableDivElement();
        // 郵便番号、住所、読み仮名の３列のリスト（<ul>）を空にした状態
        e.innerHTML = '<ul class="result-column"></ul><ul class="result-column"></ul><ul class="result-column"></ul>';
    }

    /**
     * @returns {HTMLInputElement}
     */
    getZipcodeInputElement() {
        return document.querySelector("#zipcode-input");
    }

    /**
     * @returns {HTMLInputElement}
     */
    getKenInputElement() {
        return document.querySelector("#prefecture-input");
    }

    /**
     * @returns {HTMLSelectElement}
     */
    getKenMatchingWaySelectElement() {
        return document.querySelector("#prefecture-matching-way-select");
    }

    /**
     * @returns {HTMLInputElement}
     */
    getCityInputElement() {
        return document.querySelector("#city-input");
    }

    /**
     * @returns {HTMLSelectElement}
     */
    getCityMatchingWaySelectElement() {
        return document.querySelector("#city-matching-way-select");
    }

    /**
     * @returns {HTMLInputElement}
     */
    getTownInputElement() {
        return document.querySelector("#town-input");
    }

    /**
     * @returns {HTMLSelectElement}
     */
    getTownMatchingWaySelectElement() {
        return document.querySelector("#town-matching-way-select");
    }

    /**
     * @returns {HTMLInputElement}
     */
    getYahooMapRadioButtonElement() {
        return document.querySelector("#map-yahoo");
    }

    /**
     * @returns {HTMLInputElement}
     */
    getGoogleMapRadioButtonElement() {
        return document.querySelector("#map-google");
    }

    /**
     * @returns {HTMLUListElement}
     */
    getLogUlElement() {
        return document.querySelector("#log");
    }

    /**
     * @returns {HTMLParagraphElement}
     */
    getResultCountPElement() {
        return document.querySelector("#result-count");
    }

    /**
     * @returns {HTMLDivElement}
     */
    getResultTableDivElement() {
        return document.querySelector("#result-table");
    }
}
