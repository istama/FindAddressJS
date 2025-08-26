"use string";

class OpenMapPageUseCase {
    #mapPageOpener;

    constructor(mapPageOpener) {
        this.#mapPageOpener = mapPageOpener;
    }

    execute = area => {
        this.#mapPageOpener.openMapPage(area);
    };

    setToOpenPageToYahooMap = () => {
        this.#mapPageOpener.setToOpenPageToYahooMap();
    };

    setToOpenPageToGoogleMap = () => {
        this.#mapPageOpener.setToOpenPageToGoogleMap();
    };
}
