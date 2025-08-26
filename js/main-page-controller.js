"use strict";

class MainPageController {
    #mainPageView;
    #mainPagePresenter;
    #searchAddressUseCase;
    #openMapPageUseCase;

    constructor(mainPageView, mainPagePresenter, searchAddressUseCase, openMapPageUseCase) {
        this.#mainPageView = mainPageView;
        this.#mainPagePresenter = mainPagePresenter;
        this.#searchAddressUseCase = searchAddressUseCase;
        this.#openMapPageUseCase = openMapPageUseCase;
    }

    initialize() {
        /*
         * bind()について
         * メソッドの中のthis参照は、オブジェクトとメソッドを一緒に呼び出さないと機能しない。（obj.method()のような書き方）
         * つまり、メソッドをコールバック関数として呼び出すと、this参照は失われるということ。
         * コールバック関数のbind()メソッドに値を渡すと、その値がコールバック関数のthis参照になる。
         */
        this.#mainPageView.bindSearchAddress(this.#getInputSearchConditionHandler(this.handleSearchAddress.bind(this)).bind(this));
        this.#mainPageView.bindSetToOpenPageToYahooMap(this.handleSetToOpenPageToYahooMap.bind(this));
        this.#mainPageView.bindSetToOpenPageToGoogleMap(this.handleSetToOpenPageToGoogleMap.bind(this));
    }

    #getInputSearchConditionHandler(handler) {
        let lastInput = "";

        return function (event) {
            // 参考 inputEventについて
            // https://developer.mozilla.org/ja/docs/Web/API/InputEvent
            // https://developer.mozilla.org/ja/docs/Web/API/InputEvent/inputType
            // https://rawgit.com/w3c/input-events/v1/index.html#interface-InputEvent-Attributes

            // 全角文字が入力されたとき
            if (event.inputType === "insertCompositionText") {
                // 全角文字の変換候補の選択時と選択後で２回検索しないようにするため
                if (event.data !== lastInput) {
                    handler();
                    lastInput = event.data;
                }
            }
            // 半角文字、Delete、BackSpaceのいずれかが入力されるか、カット、ペーストが行われたとき
            else if (
                event.inputType === "insertText" ||
                event.inputType === "insertFromPaste" ||
                event.inputType === "deleteContentForward" ||
                event.inputType === "deleteContentBackward" ||
                event.inputType === "deleteByCut"
            ) {
                handler();
                lastInput = "";
            }
            // 文字入力以外の検索条件の変更があったとき
            else {
                handler();
            }
        };
    }

    handleSearchAddress() {
        this.#mainPagePresenter.clearAddressList();

        // 検索条件
        const searchCondition = {
            zipcode: this.#mainPageView.getZipcode(),
            ken: this.#mainPageView.getKen(),
            city: this.#mainPageView.getCity(),
            town: this.#mainPageView.getTown(),
            kenMatcher: this.#mainPageView.getSelectedKenMatchingWay(),
            cityMatcher: this.#mainPageView.getSelectedCityMatchingWay(),
            townMatcher: this.#mainPageView.getSelectedTownMatchingWay(),
        };

        const results = this.#searchAddressUseCase.execute(searchCondition);
        this.#mainPagePresenter.setCount(results.length);
        this.#mainPagePresenter.showAddressList(results, this.#openMapPageUseCase.execute);
    }

    handleSetToOpenPageToYahooMap() {
        this.#openMapPageUseCase.setToOpenPageToYahooMap();
    }

    handleSetToOpenPageToGoogleMap() {
        this.#openMapPageUseCase.setToOpenPageToGoogleMap();
    }
}
