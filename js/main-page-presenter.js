"use strict";

class MainPagePresenter {
    #mainPageView;

    constructor(mainPageView) {
        this.#mainPageView = mainPageView;
    }

    setCount(count) {
        const p = this.#mainPageView.getResultCountPElement(count);
        p.innerText = `件数：${count}`;
    }

    showAddressList(addressList, handler) {
        // Viewに表示するためのデータ（ViewModel）に変換する
        const addressViewModels = addressList.map(address => {
            const { zipcode, ken, city, town, kenYomi, cityYomi, townYomi } = address;
            const fullAddress = `${ken}${city}${town}`;
            const fullYomi = `${kenYomi}${cityYomi}${townYomi}`;
            return {
                zipcode,
                fullAddress,
                fullYomi,
            };
        });

        // Viewに描画を依頼する
        this.#mainPageView.displayAddressList(addressViewModels, handler);
    }

    clearAddressList() {
        this.#mainPageView.clearAddressList();
    }
}
